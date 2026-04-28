export interface FileNode {
  type: 'file'
  name: string
  size: number
}

export interface FolderNode {
  type: 'folder'
  name: string
  children: TreeNode[]
}

export type TreeNode = FileNode | FolderNode
