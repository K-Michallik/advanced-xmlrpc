import { DoBootstrap, Injector, NgModule } from '@angular/core';
import { AdvancedXmlrpcApplicationComponent } from './components/advanced-xmlrpc-application/advanced-xmlrpc-application.component';
import { AdvancedXmlrpcProgramComponent } from './components/advanced-xmlrpc-program/advanced-xmlrpc-program.component';

import { UIAngularComponentsModule } from '@universal-robots/ui-angular-components';
import { BrowserModule } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { HttpBackend, HttpClientModule } from '@angular/common/http';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import {MultiTranslateHttpLoader} from 'ngx-translate-multi-http-loader';
import { PATH } from '../generated/contribution-constants';
import {BrowserAnimationsModule} from "@angular/platform-browser/animations";

export const httpLoaderFactory = (http: HttpBackend) =>
    new MultiTranslateHttpLoader(http, [
      { prefix: PATH + '/assets/i18n/', suffix: '.json' },
      { prefix: './ui/assets/i18n/', suffix: '.json' },
    ]);

@NgModule({

  declarations: [
      AdvancedXmlrpcApplicationComponent,
      AdvancedXmlrpcProgramComponent
],
    imports: [
      BrowserModule,
      BrowserAnimationsModule,
      UIAngularComponentsModule,
      HttpClientModule,
      TranslateModule.forRoot({
        loader: { provide: TranslateLoader, useFactory: httpLoaderFactory, deps: [HttpBackend] },
        useDefaultLang: false,
      })
    ],
    providers: [],
})

export class AppModule implements DoBootstrap {
  constructor(private injector: Injector) {
  }

  ngDoBootstrap() {
    const advancedxmlrpcapplicationComponent = createCustomElement(AdvancedXmlrpcApplicationComponent, {injector: this.injector});
    customElements.define('krmi-advanced-xmlrpc-advanced-xmlrpc-application', advancedxmlrpcapplicationComponent);
    const advancedxmlrpcprogramComponent = createCustomElement(AdvancedXmlrpcProgramComponent, {injector: this.injector});
    customElements.define('krmi-advanced-xmlrpc-advanced-xmlrpc-program', advancedxmlrpcprogramComponent);
  }

  // This function is never called, because we don't want to actually use the workers, just tell webpack about them
  registerWorkersWithWebPack() {
    new Worker(new URL('./components/advanced-xmlrpc-application/advanced-xmlrpc-application.behavior.worker.ts'
        /* webpackChunkName: "advanced-xmlrpc-application.worker" */, import.meta.url), {
      name: 'advanced-xmlrpc-application',
      type: 'module'
    });new Worker(new URL('./components/advanced-xmlrpc-program/advanced-xmlrpc-program.behavior.worker.ts'
        /* webpackChunkName: "advanced-xmlrpc-program.worker" */, import.meta.url), {
      name: 'advanced-xmlrpc-program',
      type: 'module'
    });
  }
}

