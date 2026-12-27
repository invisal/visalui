import { BTree, type TreeNode } from "./b-tree";

const leaf = (...keys: number[]): TreeNode => ({ keys });
const tree: TreeNode = {
  keys: [50],
  children: [
    { keys: [20, 35], children: [leaf(5, 10), leaf(20, 25), leaf(35, 40)] },
    { keys: [65, 80], children: [leaf(50, 55), leaf(65, 70), leaf(80, 90)] },
  ],
};

/** The nodes on the way to a key in color, and the rest subtle. */
function search(node: TreeNode, key: number): TreeNode {
  // The child after the last key that is not above what we look for.
  const at = node.keys.filter((other) => Number(other) <= key).length;
  return {
    ...node,
    color: "blue",
    children: node.children?.map((child, i) =>
      i === at ? search(child, key) : subtle(child),
    ),
  };
}
const subtle = (node: TreeNode): TreeNode => ({
  ...node,
  subtle: true,
  children: node.children?.map(subtle),
});

// A write of 95 copies the leaf it goes in, and every node above it. The old ones
// stay as they are. What is not on the way is shared, so it is the same object in both.
// The last leaf is the one to show: its copies are at the side, and cross no lines.
const [left, right] = tree.children!;
const [first, second, third] = right.children!;
const before: TreeNode = {
  ...tree,
  subtle: true,
  children: [left, { ...right, subtle: true, children: [first, second, { ...third, subtle: true }] }],
};
const after: TreeNode = {
  keys: [50],
  color: "green",
  children: [
    left,
    {
      keys: [65, 80],
      color: "green",
      children: [first, second, { keys: [80, 90, 95], color: "green" }],
    },
  ],
};

export default function Example() {
  return (
    <div className="flex flex-col gap-4">
      <p>First, the whole tree. Only the leaves hold rows.</p>
      <BTree label="A tree of three levels and six leaves" root={tree} />
      <p>Then the way to 90: one node on each level.</p>
      <BTree label="The three nodes read to find 90" root={search(tree, 90)} />
      <p>
        Then a write of 95. The three nodes on the way are copied, and the copies point at
        everything else. The old root still reads the tree as it was.
      </p>
      <BTree label="The old root and the new one, sharing four nodes" root={[before, after]} />
    </div>
  );
}
