import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdvancedXmlrpcProgramComponent } from './advanced-xmlrpc-program.component';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { UIAngularComponentsModule } from '@universal-robots/ui-angular-components';
import { Observable, of } from 'rxjs';

describe('AdvancedXmlrpcProgramComponent', () => {
    let fixture: ComponentFixture<AdvancedXmlrpcProgramComponent>;
    let component: AdvancedXmlrpcProgramComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [AdvancedXmlrpcProgramComponent],
            imports: [
                UIAngularComponentsModule,
                TranslateModule.forRoot({
                    loader: {
                        provide: TranslateLoader,
                        useValue: {
                            getTranslation(): Observable<Record<string, string>> {
                                return of({});
                            },
                        },
                    },
                }),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(AdvancedXmlrpcProgramComponent);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
});
