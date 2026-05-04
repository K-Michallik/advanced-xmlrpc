/// <reference lib="webworker" />
import {
    ApplicationBehaviors,
    ApplicationNode,
    OptionalPromise,
    registerApplicationBehavior,
    ScriptBuilder
} from '@universal-robots/contribution-api';
import { AdvancedXmlrpcApplicationNode } from './advanced-xmlrpc-application.node';

const createApplicationNode = (): OptionalPromise<AdvancedXmlrpcApplicationNode> => ({
    type: 'krmi-advanced-xmlrpc-advanced-xmlrpc-application',
    version: '1.0.0',
    parameters: {
        profileId: 1,
        minQuality: 0.8,
        maxOffsetM: 0.05,
        enableMotion: false,
    },
});

const generatePreambleScriptCode = (node: AdvancedXmlrpcApplicationNode): OptionalPromise<ScriptBuilder> => {
    const builder = new ScriptBuilder();
    const url = 'http://servicegateway/krmi/advanced-xmlrpc/advanced-xmlrpc-backend/xmlrpc/';
    builder.addStatements(`axr_handle = rpc_factory("xmlrpc", "${url}")`);
    return builder;
};

const upgradeApplicationNode =
    (loadedNode: ApplicationNode, defaultNode: AdvancedXmlrpcApplicationNode): AdvancedXmlrpcApplicationNode =>
        defaultNode;

const downgradeApplicationNode =
    (loadedNode: ApplicationNode, defaultNode: AdvancedXmlrpcApplicationNode): AdvancedXmlrpcApplicationNode =>
        defaultNode;

const behaviors: ApplicationBehaviors = {
    factory: createApplicationNode,
    generatePreamble: generatePreambleScriptCode,
    upgradeNode: upgradeApplicationNode,
    downgradeNode: downgradeApplicationNode,
};

registerApplicationBehavior(behaviors);
