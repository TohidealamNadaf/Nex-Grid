import { Injectable } from '@angular/core';
import { UltraGridNode, UltraGridGroupNode, UltraGridGroupFooterNode } from '../models/row.model';

@Injectable({ providedIn: 'root' })
export class GridFlattenerService {

    flatten(nodes: UltraGridNode[], groupStateMap: Map<string, boolean>, groupIncludeFooter: boolean = false): UltraGridNode[] {
        const result: UltraGridNode[] = [];
        this.traverse(nodes, groupStateMap, groupIncludeFooter, result);
        return result;
    }

    private traverse(nodes: UltraGridNode[], stateMap: Map<string, boolean>, groupIncludeFooter: boolean, result: UltraGridNode[]) {
        for (const node of nodes) {
            // Push the current node (could be a group header or a leaf)
            result.push(node);

            // If it's a group node, only push its children if it is explicitly expanded in the state map
            if (node.type === 'group') {
                const groupNode = node as UltraGridGroupNode;
                const isExpanded = stateMap.get(groupNode.id as string);

                if (isExpanded) {
                    if (groupNode.children && groupNode.children.length > 0) {
                        this.traverse(groupNode.children, stateMap, groupIncludeFooter, result);
                    }

                    if (groupIncludeFooter) {
                        const footerNode: UltraGridGroupFooterNode = {
                            id: `${groupNode.id}-footer`,
                            type: 'group-footer',
                            level: groupNode.level,
                            parent: groupNode.parent,
                            groupField: groupNode.groupField,
                            groupKey: groupNode.groupKey,
                            data: { ...groupNode.data } // Copy aggregated data
                        };
                        result.push(footerNode);
                    }
                }
            }
        }
    }
}
