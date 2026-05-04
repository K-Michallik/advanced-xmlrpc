import { ProgramNode } from '@universal-robots/contribution-api';

export interface AdvancedXmlrpcProgramNode extends ProgramNode {
    type: string;
    parameters: {
        enableMotion?: boolean;
    };
    lockChildren?: boolean;
    allowsChildren?: boolean;
}
