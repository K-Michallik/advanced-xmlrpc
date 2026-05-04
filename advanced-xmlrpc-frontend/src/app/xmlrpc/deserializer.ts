export function deserializeMethodResponse(xml: string): any {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xml, 'text/xml');

    const parseValue = (node: Element): any => {
        const childNode = node.firstElementChild;

        if (childNode) {
            switch (childNode.nodeName) {
                case 'string':
                    return childNode.textContent || '';
                case 'int':
                case 'i4':
                    return parseInt(childNode.textContent || '0', 10);
                case 'double':
                    return parseFloat(childNode.textContent || '0.0');
                case 'boolean':
                    const textContent = childNode.textContent;
                    return textContent === '1' || (textContent && textContent.toLowerCase() === 'true');
                case 'array':
                    const dataNode = childNode.querySelector('data');
                    if (dataNode) {
                        const values = Array.from(dataNode.querySelectorAll(':scope > value'));
                        return values.map(parseValue);
                    }
                    return [];
                case 'struct':
                    const members = Array.from(childNode.querySelectorAll(':scope > member'));
                    const structObj: { [key: string]: any } = {};
                    members.forEach((member) => {
                        const name = member.querySelector(':scope > name')?.textContent || '';
                        const valueNode = member.querySelector(':scope > value');
                        structObj[name] = valueNode ? parseValue(valueNode) : null;
                    });
                    return structObj;
            }
        }
        return null;
    };

    const methodResponseNode = xmlDoc.querySelector('methodResponse');
    if (methodResponseNode) {
        const faultNode = methodResponseNode.querySelector('fault');
        if (faultNode) {
            const valueNode = faultNode.querySelector('value');
            const fault = valueNode ? parseValue(valueNode) : {};
            throw new Error(`XML-RPC fault ${fault.faultCode}: ${fault.faultString}`);
        }
        const paramsNode = methodResponseNode.querySelector('params');
        if (paramsNode) {
            const paramNode = paramsNode.querySelector('param');
            if (paramNode) {
                const valueNode = paramNode.querySelector(':scope > value');
                if (valueNode) {
                    return parseValue(valueNode);
                }
            }
        }
    }
    return null;
}
