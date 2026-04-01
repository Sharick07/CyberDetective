import { TreeNode, Evidence } from '../types';

export function getHeight(node: TreeNode | null): number {
  return node ? node.height : 0;
}

export function getBalance(node: TreeNode | null): number {
  return node ? getHeight(node.left) - getHeight(node.right) : 0;
}

export function createNode(evidence: Evidence): TreeNode {
  return {
    id: Math.random().toString(36).substr(2, 9),
    evidence,
    left: null,
    right: null,
    height: 1
  };
}

export function rotateRight(y: TreeNode): TreeNode {
  const x = y.left!;
  const T2 = x.right;

  x.right = y;
  y.left = T2;

  y.height = Math.max(getHeight(y.left), getHeight(y.right)) + 1;
  x.height = Math.max(getHeight(x.left), getHeight(x.right)) + 1;

  return x;
}

export function rotateLeft(x: TreeNode): TreeNode {
  const y = x.right!;
  const T2 = y.left;

  y.left = x;
  x.right = T2;

  x.height = Math.max(getHeight(x.left), getHeight(x.right)) + 1;
  y.height = Math.max(getHeight(y.left), getHeight(y.right)) + 1;

  return y;
}

export function insertNode(node: TreeNode | null, evidence: Evidence): TreeNode {
  if (!node) return createNode(evidence);

  if (evidence.severity < node.evidence.severity) {
    node.left = insertNode(node.left, evidence);
  } else if (evidence.severity > node.evidence.severity) {
    node.right = insertNode(node.right, evidence);
  } else {
    return node;
  }

  node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));

  const balance = getBalance(node);

  // Left Left Case
  if (balance > 1 && evidence.severity < node.left!.evidence.severity) {
    return rotateRight(node);
  }

  // Right Right Case
  if (balance < -1 && evidence.severity > node.right!.evidence.severity) {
    return rotateLeft(node);
  }

  // Left Right Case
  if (balance > 1 && evidence.severity > node.left!.evidence.severity) {
    node.left = rotateLeft(node.left!);
    return rotateRight(node);
  }

  // Right Left Case
  if (balance < -1 && evidence.severity < node.right!.evidence.severity) {
    node.right = rotateRight(node.right!);
    return rotateLeft(node);
  }

  return node;
}
