import { ApplicationNode } from '@universal-robots/contribution-api';

export interface AdvancedXmlrpcApplicationNode extends ApplicationNode {
    type: string;
    version: string;
    parameters: {
        profileId: number;
        minQuality: number;
        maxOffsetM: number;
        enableMotion: boolean;
    };
}
