import { TranslateService } from '@ngx-translate/core';
import { first } from 'rxjs/operators';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ApplicationPresenterAPI, ApplicationPresenter, RobotSettings } from '@universal-robots/contribution-api';
import { AdvancedXmlrpcApplicationNode } from './advanced-xmlrpc-application.node';
import { URCAP_ID, VENDOR_ID } from '../../../generated/contribution-constants';
import { XmlRpcClient } from '../../xmlrpc/xmlrpc-client';

@Component({
    templateUrl: './advanced-xmlrpc-application.component.html',
    styleUrls: ['./advanced-xmlrpc-application.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false,
})
export class AdvancedXmlrpcApplicationComponent implements ApplicationPresenter, OnChanges {
    @Input() applicationAPI: ApplicationPresenterAPI;
    @Input() robotSettings: RobotSettings;
    @Input() applicationNode: AdvancedXmlrpcApplicationNode;

    private xmlrpc: XmlRpcClient;
    responseText: string = '';
    responseLabel: string = '';

    constructor(
        protected readonly translateService: TranslateService,
        protected readonly cd: ChangeDetectorRef,
    ) {}

    ngOnChanges(changes: SimpleChanges): void {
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

        if (changes?.applicationAPI?.currentValue) {
            const url = this.applicationAPI.getContainerContributionURL(
                VENDOR_ID, URCAP_ID, 'advanced-xmlrpc-backend', 'xmlrpc'
            );
            this.xmlrpc = new XmlRpcClient(`${location.protocol}//${url}/`);
        }
    }

    get profileId(): number {
        return this.applicationNode?.parameters?.profileId ?? 1;
    }

    set profileId(value: number) {
        if (this.applicationNode) {
            this.applicationNode.parameters.profileId = value;
            this.saveNode();
        }
    }

    get minQuality(): number {
        return this.applicationNode?.parameters?.minQuality ?? 0.8;
    }

    set minQuality(value: number) {
        if (this.applicationNode) {
            this.applicationNode.parameters.minQuality = value;
            this.saveNode();
        }
    }

    get maxOffsetM(): number {
        return this.applicationNode?.parameters?.maxOffsetM ?? 0.05;
    }

    set maxOffsetM(value: number) {
        if (this.applicationNode) {
            this.applicationNode.parameters.maxOffsetM = value;
            this.saveNode();
        }
    }

    get enableMotion(): boolean {
        return this.applicationNode?.parameters?.enableMotion ?? false;
    }

    set enableMotion(value: boolean) {
        if (this.applicationNode) {
            this.applicationNode.parameters.enableMotion = value;
            this.saveNode();
        }
    }

    toggleMotion() {
        this.enableMotion = !this.enableMotion;
    }

    async previewPlan() {
        this.responseLabel = 'Plan Preview';
        this.responseText = await this.callBackend(() =>
            this.xmlrpc.methodCall('plan_pick', this.profileId, this.minQuality, this.maxOffsetM)
        );
        this.cd.detectChanges();
    }

    async checkStatus() {
        this.responseLabel = 'Server Status';
        this.responseText = await this.callBackend(() => this.xmlrpc.methodCall('get_status'));
        this.cd.detectChanges();
    }

    private async callBackend(fn: () => Promise<unknown>): Promise<string> {
        if (!this.xmlrpc) {
            return 'Backend not connected';
        }
        try {
            return JSON.stringify(await fn(), null, 2);
        } catch (err) {
            return `Error: ${(err as Error).message}`;
        }
    }

    saveNode() {
        this.cd.detectChanges();
        this.applicationAPI.applicationNodeService.updateNode(this.applicationNode);
    }
}
