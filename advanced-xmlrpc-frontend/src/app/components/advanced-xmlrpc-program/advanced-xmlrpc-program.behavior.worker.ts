/// <reference lib="webworker" />
import {
    InsertionContext,
    OptionalPromise,
    ProgramBehaviorAPI,
    ProgramBehaviors,
    ProgramNode,
    registerProgramBehavior,
    ScriptBuilder,
    ValidationContext,
    ValidationResponse,
} from '@universal-robots/contribution-api';
import { AdvancedXmlrpcApplicationNode } from '../advanced-xmlrpc-application/advanced-xmlrpc-application.node';
import { AdvancedXmlrpcProgramNode } from './advanced-xmlrpc-program.node';
import { VENDOR_ID, URCAP_ID } from '../../../generated/contribution-constants';

const APP_NODE_TYPE = `${VENDOR_ID}-${URCAP_ID}-advanced-xmlrpc-application`;

const getApplicationNode = async (): Promise<AdvancedXmlrpcApplicationNode> => {
    const api = new ProgramBehaviorAPI(self);
    return await api.applicationService.getApplicationNode(APP_NODE_TYPE) as AdvancedXmlrpcApplicationNode;
};

const createProgramNodeLabel = (node: AdvancedXmlrpcProgramNode): string => {
    const mode = node.parameters.enableMotion ? 'MOVE' : 'DRY-RUN';
    return `Pick Plan (${mode})`;
};

const createProgramNode = (): OptionalPromise<AdvancedXmlrpcProgramNode> => ({
    type: 'krmi-advanced-xmlrpc-advanced-xmlrpc-program',
    version: '1.0.0',
    lockChildren: false,
    allowsChildren: false,
    parameters: {},
});

const generateScriptCodeBefore = async (_node: AdvancedXmlrpcProgramNode): Promise<ScriptBuilder> => {
    const appNode = await getApplicationNode();
    const { profileId, minQuality, maxOffsetM, enableMotion } = appNode.parameters;

    const builder = new ScriptBuilder();

    builder.addStatements(
        `# --- Advanced XML-RPC Pick Planner ---`
    );
    builder.addStatements(
        `local axr_plan = axr_handle.plan_pick(${profileId}, ${minQuality}, ${maxOffsetM})`
    );

    builder.addStatements(`if axr_plan.ok == False:`);
    builder.addStatements(`  popup(str_cat("Plan failed: ", axr_plan.message), title="Pick Planner", warning=True, error=False, blocking=True)`);

    if (enableMotion) {
        builder.addStatements(`else:`);
        builder.addStatements(`  # Reconstruct poses from XML-RPC arrays (list -> pose conversion)`);
        builder.addStatements(`  local axr_approach = p[axr_plan.approach_pose[0], axr_plan.approach_pose[1], axr_plan.approach_pose[2], axr_plan.approach_pose[3], axr_plan.approach_pose[4], axr_plan.approach_pose[5]]`);
        builder.addStatements(`  local axr_target = p[axr_plan.target_pose[0], axr_plan.target_pose[1], axr_plan.target_pose[2], axr_plan.target_pose[3], axr_plan.target_pose[4], axr_plan.target_pose[5]]`);
        builder.addStatements(`  textmsg(str_cat("Moving to target, quality=", to_str(axr_plan.quality)))`);
        builder.addStatements(`  movel(axr_approach, a=${minQuality > 0.9 ? 1.2 : 0.5}, v=axr_plan.speed)`);
        builder.addStatements(`  movel(axr_target, a=axr_plan.acceleration, v=axr_plan.speed)`);
        builder.addStatements(`  movel(axr_approach, a=axr_plan.acceleration, v=axr_plan.speed)`);
    } else {
        builder.addStatements(`else:`);
        builder.addStatements(`  local axr_msg = str_cat("Quality: ", to_str(axr_plan.quality))`);
        builder.addStatements(`  axr_msg = str_cat(axr_msg, str_cat(" Target: ", to_str(axr_plan.target_pose)))`);
        builder.addStatements(`  axr_msg = str_cat(axr_msg, str_cat(" Approach: ", to_str(axr_plan.approach_pose)))`);
        builder.addStatements(`  popup(axr_msg, title="DRY-RUN Pick Plan", warning=False, error=False, blocking=True)`);
    }

    builder.addStatements(`end`);
    builder.addStatements(`# --- End Pick Planner ---`);

    return builder;
};

const generateScriptCodeAfter = (_node: AdvancedXmlrpcProgramNode): OptionalPromise<ScriptBuilder> =>
    new ScriptBuilder();

const generatePreambleScriptCode = (_node: AdvancedXmlrpcProgramNode): OptionalPromise<ScriptBuilder> =>
    new ScriptBuilder();

const validate = async (_node: AdvancedXmlrpcProgramNode, _ctx: ValidationContext): Promise<ValidationResponse> => {
    const appNode = await getApplicationNode();
    return { isValid: !!appNode?.parameters };
};

const allowChildInsert = (_node: ProgramNode, _childType: string): OptionalPromise<boolean> => true;

const allowedInsert = (_ctx: InsertionContext): OptionalPromise<boolean> => true;

const nodeUpgrade = (loadedNode: ProgramNode): ProgramNode => loadedNode;

const behaviors: ProgramBehaviors = {
    programNodeLabel: createProgramNodeLabel,
    factory: createProgramNode,
    generateCodeBeforeChildren: generateScriptCodeBefore,
    generateCodeAfterChildren: generateScriptCodeAfter,
    generateCodePreamble: generatePreambleScriptCode,
    validator: validate,
    allowsChild: allowChildInsert,
    allowedInContext: allowedInsert,
    upgradeNode: nodeUpgrade,
};

registerProgramBehavior(behaviors);
