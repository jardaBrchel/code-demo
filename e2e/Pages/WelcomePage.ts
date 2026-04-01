import { Locator,Page } from '@playwright/test';
export class WelcomePage {
    page:Page
    signUpButton: Locator
    anonymousRegisterButton: Locator
    loginEmailButton: Locator
    loginGoogleButton: Locator
    loginAppleButton: Locator
    
    constructor(page:Page){
        this.page = page;
        this.signUpButton = page.locator("");
        this.anonymousRegisterButton = page.locator("");
        this.loginEmailButton = page.locator("");
        this.loginGoogleButton = page.locator("");
        this.loginAppleButton = page.locator("");
    }

}