// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  serverBaseUrl: 'http://localhost:5002/api',
  clientId: 'f0370fa4-a003-4694-bdd4-fb1c4994439b',
  authority: 'https://login.microsoftonline.com/510f49c6-2244-4bc7-a253-64d23d0a8a61',
  redirectUri: 'http://localhost:4200/dashboard'
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
