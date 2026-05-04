import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdvancedXmlrpcApplicationComponent } from './advanced-xmlrpc-application.component';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { UIAngularComponentsModule } from '@universal-robots/ui-angular-components';
import { Observable, of } from 'rxjs';

describe('AdvancedXmlrpcApplicationComponent', () => {
    let fixture: ComponentFixture<AdvancedXmlrpcApplicationComponent>;
    let component: AdvancedXmlrpcApplicationComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [AdvancedXmlrpcApplicationComponent],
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

        fixture = TestBed.createComponent(AdvancedXmlrpcApplicationComponent);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
});
