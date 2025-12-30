'use strict';

describe('enforcementLocationService', function () {

    /* ======================================== App module definition  ==================================================== */
    beforeEach(module('app'));

    /* ======================================== Injection var definition  ==================================================== */
    var service, sessionSvc, cmnSvc, httpSvc, $q, $rootScope;

    /* ======================================== Global var definition  ==================================================== */
    var responseObj, errorResponseObj, getRegularEnforcementLocationsListSvcResp, hasError;

    /* ======================================== Service & other modules definitions  ==================================================== */
    beforeEach(function () {

        module(function ($provide) {

            $provide.service('sessionService', function() {

                var stateObj = {
                    leftMenuItems: [],
                    leftSideMenuStates: {},
                    toOpenTab: {}
                }
                
                var getStateObj = jasmine.createSpy('getStateObj').and.callFake(function() {
                    return stateObj;
                });

                var authenticateSession = jasmine.createSpy('authenticateSession').and.callFake(function() {
                    console.log('authenticated session');
                });

                var isUserLoggedIn = jasmine.createSpy('isUserLoggedIn').and.callFake(function() {
                    return true;
                })

                return {
                    getStateObj: getStateObj,
                    authenticateSession: authenticateSession,
                    isUserLoggedIn: isUserLoggedIn
                };
            });
            
            $provide.service('commonService', function () {

                var q = {
                    defer: jasmine.createSpy('defer').and.callFake(function () {
                        return $q.defer();
                    })
                };

                var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                    if (obj === null || obj === undefined)
                        return false;
                    else
                        return true;
                });

                return {
                    $q: q,
                    isObjPresent: isObjPresent
                };
            });

            $provide.service('httpRequestService', function ($q) {

                var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken) {
                    responseObj = {
                        status: "OK",
                        message: null,
                        data: {}
                    };

                    if (!hasError) {
                        if (apiObjKey == 'get_locations') {
                            responseObj.data = getRegularEnforcementLocationsListSvcResp;
                            return $q.when(responseObj);
                        } else {
                            return $q.reject(errorResponseObj);
                        }
                    } else {
                        return $q.reject(errorResponseObj);
                    }
                });

                return {
                    http: http
                };
            })
        });

        module('enforcementLocation');
    });

    /* ======================================== Dependency injections & spies setup  ==================================================== */
    beforeEach(inject(function (_enforcementLocationService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _$rootScope_) {
        service = _enforcementLocationService_;
        sessionSvc = _sessionService_;
        cmnSvc = _commonService_;
        httpSvc = _httpRequestService_;
        $q = _$q_;
        $rootScope = _$rootScope_;
    }));

    /* ======================================== Specs  ==================================================== */
    beforeEach(function () {
        hasError = false;
    });

    describe('getRegularEnforcementLocationsListSvc', function () {

        it('expect to be defined', function () {
            expect(service.getRegularEnforcementLocationsListSvc).toBeDefined();
        });

        it('expect to call http with get_locations', function () {
            var actualResponse;
            service.getRegularEnforcementLocationsListSvc().then(function (data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('get_locations', undefined, undefined, true);
        });

        it('expect to reject response if any error happens', function () {
            hasError = true;
            var actualResponse, errorReponse;
            var expectedResponse = {
                "status": "INVALID_REQUEST",
                "message": "Validation error occurred",
                "data": null
            };
            errorResponseObj = expectedResponse;

            service.getRegularEnforcementLocationsListSvc().then(function (data) {
                actualResponse = data;
            }, function (err) {
                errorReponse = err;
            });
            $rootScope.$digest();
            expect(errorReponse).toEqual(expectedResponse);
        });
    });

});
