import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ProgramPresenter, ProgramPresenterAPI, RobotSettings } from '@universal-robots/contribution-api';
import { AdvancedXmlrpcApplicationNode } from '../advanced-xmlrpc-application/advanced-xmlrpc-application.node';
import { AdvancedXmlrpcProgramNode } from './advanced-xmlrpc-program.node';
import { first } from 'rxjs/operators';
import { URCAP_ID, VENDOR_ID } from '../../../generated/contribution-constants';

@Component({
    templateUrl: './advanced-xmlrpc-program.component.html',
    styleUrls: ['./advanced-xmlrpc-program.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false,
})
export class AdvancedXmlrpcProgramComponent implements OnChanges, ProgramPresenter {
    @Input() presenterAPI: ProgramPresenterAPI;
    @Input() robotSettings: RobotSettings;
    @Input() contributedNode: AdvancedXmlrpcProgramNode;

    applicationNode: AdvancedXmlrpcApplicationNode;

    constructor(
        protected readonly translateService: TranslateService,
        protected readonly cd: ChangeDetectorRef,
    ) {}

    async ngOnChanges(changes: SimpleChanges): Promise<void> {
        this.applicationNode = await this.presenterAPI.applicationService.getApplicationNode(
            `${VENDOR_ID}-${URCAP_ID}-advanced-xmlrpc-application`
        ) as AdvancedXmlrpcApplicationNode;

        if (this.applicationNode && this.contributedNode) {
            const appMotion = this.applicationNode.parameters?.enableMotion ?? false;
            if (this.contributedNode.parameters.enableMotion !== appMotion) {
                this.contributedNode.parameters.enableMotion = appMotion;
                this.saveNode();
            }
        }

        if (changes?.robotSettings) {
            if (!changes?.robotSettings?.currentValue) {
                return;
            }
            if (changes?.robotSettings?.isFirstChange()) {
                if (changes?.robotSettings?.currentValue) {
                    this.translateService.use(changes?.robotSettings?.currentValue?.language);
                }
                this.translateService.setDefaultLang('en');
            }
            this.translateService
                .use(changes?.robotSettings?.currentValue?.language)
                .pipe(first())
                .subscribe(() => {
                    this.cd.detectChanges();
                });
        }
    }

    get profileId(): number {
        return this.applicationNode?.parameters?.profileId ?? 1;
    }

    get minQuality(): number {
        return this.applicationNode?.parameters?.minQuality ?? 0.8;
    }

    get maxOffsetM(): number {
        return this.applicationNode?.parameters?.maxOffsetM ?? 0.05;
    }

    get motionModeLabel(): string {
        return (this.applicationNode?.parameters?.enableMotion ?? false) ? 'MOVE' : 'DRY-RUN';
    }

    async saveNode() {
        this.cd.detectChanges();
        await this.presenterAPI.programNodeService.updateNode(this.contributedNode);
    }
}
