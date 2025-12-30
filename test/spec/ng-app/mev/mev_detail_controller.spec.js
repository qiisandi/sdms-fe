'use strict';
(function () {
    describe('mevDetailController', function () {

        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var cmnSvc, sessionSvc, evntSvc, rootSvc, tagSvc, httpSvc, jobSvc, translationHelper, svc, $scope, $q, $rootScope, $controller, $injector, vm;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj, mevRespObj = {},
            mev = {},
            formDirectiveObj;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {
            module(function ($provide) {

                $provide.service('sessionService', function () {

                    var stateObj = {
                        leftMenuItems: [],
                        leftSideMenuStates: {},
                        toOpenTab: {}
                    };

                    var permissionObj = {
                        permissions: {
                            mevs_update: true,
                            special_events_update: true,
                            special_events_destroy: true
                        }
                    };

                    var getStateObj = jasmine.createSpy('getStateObj').and.callFake(function () {
                        return stateObj;
                    });

                    var authenticateSession = jasmine.createSpy('authenticateSession').and.callFake(function () {
                        console.log('authenticated session');
                    });

                    var isUserLoggedIn = jasmine.createSpy('isUserLoggedIn').and.callFake(function () {
                        return true;
                    })

                    return {
                        getStateObj: getStateObj,
                        authenticateSession: authenticateSession,
                        isUserLoggedIn: isUserLoggedIn,
                        userData: permissionObj
                    };
                });

                $provide.service('eventsService', function () {
                    var event_stateModified = jasmine.createSpy('event_stateModified').and.callThrough();
                    var on_pageContentChange = jasmine.createSpy('on_pageContentChange ').and.callThrough();

                    return {
                        event_stateModified: event_stateModified,
                        on_pageContentChange: on_pageContentChange
                    }
                });

                $provide.service('rootService', function () {
                    var goToPage = jasmine.createSpy('goToPage').and.callFake(function () {
                        return;
                    });

                    return {
                        goToPage: goToPage
                    }
                });

                $provide.service('mevService', function ($q) {
                    mevRespObj = {
                        "imageUrl": null,
                        "name": "vehic112345",
                        "plateNumber": "wb34-1234",
                        "status": 1,
                        "brand": "toyota",
                        "model": "i10",
                        "color": "red",
                        "availability": 1,
                        "unavailabilityStart": "1484545502",
                        "unavailabilityEnd": "1484545502",
                        "mileage": 21,
                        "maxSpeed": 25,
                        "contractor": "Deepak",
                        "contractorPhoneNumber": "98-74563210",
                        "contractStart": 1484545502,
                        "contractEnd": 1484545502,
                        "contractSupervisor": "Mohit",
                        "contractSupervisorPhoneNumber": "13-45678900",
                        "paired_fos": [],
                        "tags": [],
                        "eht": {
                            "id": 6,
                            "name": "Deepak EHT6"
                        },
                        "notes": [
                            {
                                "id": 2,
                                "message": "EHT not working hour",
                                "createdBy": null,
                                "createdAt": 1486106639
	                            }, {
                                "id": 1,
                                "message": "EHT working hour 1am-2pm",
                                "createdBy": null,
                                "createdAt": 1486106639
	                        }
                        ],
                        "jobs": [],
                        "zone": {
                            "description": "Zone 1 description",
                            "geometry": "POLYGON((11554034.56162935 149496.33617807023,11554244.763457134 148531.31869596988,11554947.028654505 148865.73069471752,11554411.969456507 149749.53383426488,11554034.56162935 149496.3361780702))",
                            "id": 10000,
                            "name": "Zone 1"
                        }
                    };
                    var getMevByIdSvc = jasmine.createSpy('getMevByIdSvc').and.callFake(function () {
                        return $q.when(mevRespObj);
                    });

                    return {
                        mev: mev,
                        getMevByIdSvc: getMevByIdSvc,
                    };
                });

                $provide.provider('translationHelper', function () {
                    var get = function () {
                        return this
                    };

                    var getTranslationType = jasmine.createSpy('getTranslationType').and.callThrough();

                    return {
                        $get: get,
                        getTranslationType: getTranslationType
                    }
                });

                $provide.service('commonService', function () {
                    var loadingMode = jasmine.createSpy('loadingMode').and.callThrough();

                    var resizeMap = jasmine.createSpy('resizeMap').and.callThrough();

                    var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                        if (obj == null || obj == undefined)
                            return false;
                        else
                            return true;
                    });

                    var getUUID = jasmine.createSpy('getUUID').and.callThrough();

                    var openModal = jasmine.createSpy('openModal');

                    var isPotrait = jasmine.createSpy('isPotrait').and.callFake(function (imgUri) {
                        return $q.when(true);
                    });

                    return {
                        isObjPresent: isObjPresent,
                        loadingMode: loadingMode,
                        resizeMap: resizeMap,
                        getUUID: getUUID,
                        openModal: openModal,
                        isPotrait: isPotrait
                    };
                });

                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        responseObj = {
                            data: {}
                        };

                        if (apiObjKey == 'get_this_mev') {
                            responseObj.data = mevRespObj;
                            return $q.when(responseObj);
                        } else {
                            return $q.reject('Error');
                        }
                    });
                    return {
                        http: http
                    };
                });
            });

            module('mev');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_$injector_) {
            $injector = _$injector_;
        }));

        /* ======================================== Specs  ==================================================== */
        describe('mevDetailController', function () {

            beforeEach(function (done) {
                var _$stateParams_ = {
                    dataId: 0
                };

                sessionSvc = $injector.get('sessionService');
                rootSvc = $injector.get('rootService');
                cmnSvc = $injector.get('commonService');
                translationHelper = $injector.get('translationHelper');
                evntSvc = $injector.get('eventsService');
                svc = $injector.get('mevService');
                httpSvc = $injector.get('httpRequestService');
                $q = $injector.get('$q');
                $rootScope = $injector.get('$rootScope');
                $scope = $rootScope.$new();
                $controller = $injector.get('$controller');

                vm = $controller('mevDetailController', {
                    $scope: $scope,
                    $stateParams: _$stateParams_
                });
                svc.mev[_$stateParams_.dataId] = mevRespObj;
                $scope.$digest();
                done();
            });

            it('expect to call getMevByIdSvc', function (done) {
                var _$stateParams_ = { dataId: 5 }; // Use an ID that doesn't exist in svc.getMevByIdSvc

                vm = $controller('mevDetailController', {
                    $scope: $scope,
                    $stateParams: _$stateParams_
                });

                $scope.$digest(); // Flush $q promises

                expect(svc.getMevByIdSvc).toHaveBeenCalledWith(5);
                done();
            });

            it('expect vm.mevDetail to be populated with passed object values during controller initialisation', function (done) {
                expect(vm.mevDetail.name).toEqual(mevRespObj.name);
                expect(vm.mevDetail.plateNumber).toEqual(mevRespObj.plateNumber);
                expect(vm.mevDetail.brand).toEqual(mevRespObj.brand);
                expect(vm.mevDetail.model).toEqual(mevRespObj.model);
                expect(vm.mevDetail.status).toEqual(mevRespObj.status);
                expect(vm.mevDetail.unavailabilityStart).toEqual(mevRespObj.unavailabilityStart);
                expect(vm.mevDetail.unavailabilityEnd).toEqual(mevRespObj.unavailabilityEnd);
                expect(vm.mevDetail.mileage).toEqual(mevRespObj.mileage);
                expect(vm.mevDetail.maxSpeed).toEqual(mevRespObj.maxSpeed);
                expect(vm.mevDetail.contractor).toEqual(mevRespObj.contractor);
                expect(vm.mevDetail.contractorPhoneNumber).toEqual(mevRespObj.contractorPhoneNumber);
                expect(vm.mevDetail.contractStart).toEqual(mevRespObj.contractStart);
                expect(vm.mevDetail.contractEnd).toEqual(mevRespObj.contractEnd);
                expect(vm.mevDetail.contractSupervisor).toEqual(mevRespObj.contractSupervisor);
                expect(vm.mevDetail.contractSupervisorPhoneNumber).toEqual(mevRespObj.contractSupervisorPhoneNumber);
                expect(vm.mevDetail.zone).toEqual(mevRespObj.zone);
                expect(vm.mevDetail.eht).toEqual(mevRespObj.eht);
                expect(vm.mevDetail.tags).toEqual(mevRespObj.tags);
                expect(vm.mevDetail.jobs).toEqual(mevRespObj.jobs);
                done();
            });

            it('expect event state to be modified on init()', function () {
                expect(evntSvc.event_stateModified).toHaveBeenCalledWith(5, jasmine.any(Object));
            });

            describe('editMev', function () {
                it('expect to be defined', function () {
                    expect(vm.editMev).toBeDefined();
                });

                it('expect to call goToPage from editMev with root.edit_mev attribute', function () {
                    vm.editMev();
                    expect(rootSvc.goToPage).toHaveBeenCalledWith('root.edit_mev', undefined, 0, 0, true);
                });
            });

        });

        describe('when mev details are already loaded with mevService', function () {

            beforeEach(function (done) {
                var _$stateParams_ = {
                    dataId: 0
                };

                rootSvc = $injector.get('rootService');
                cmnSvc = $injector.get('commonService');
                translationHelper = $injector.get('translationHelper');
                evntSvc = $injector.get('eventsService');
                svc = $injector.get('mevService');
                httpSvc = $injector.get('httpRequestService');
                $q = $injector.get('$q');
                $rootScope = $injector.get('$rootScope');
                $scope = $rootScope.$new();
                $controller = $injector.get('$controller');

                svc.mev[_$stateParams_.dataId] = mevRespObj;

                vm = $controller('mevDetailController', {
                    $scope: $scope,
                    $stateParams: _$stateParams_
                });
                $scope.$digest();

                done();
            });

            it('expect event state to be modified on init()', function () {
                expect(evntSvc.event_stateModified).toHaveBeenCalledWith(5, jasmine.any(Object));
            });

            it('expect to not to call getMevByIdSvc', function () {
                expect(svc.getMevByIdSvc).not.toHaveBeenCalled();
            });

            it('expect vm.mevDetail to be populated with passed object values during controller initialisation', function (done) {
                expect(vm.mevDetail.name).toEqual(mevRespObj.name);
                expect(vm.mevDetail.plateNumber).toEqual(mevRespObj.plateNumber);
                expect(vm.mevDetail.brand).toEqual(mevRespObj.brand);
                expect(vm.mevDetail.model).toEqual(mevRespObj.model);
                expect(vm.mevDetail.status).toEqual(mevRespObj.status);
                expect(vm.mevDetail.unavailabilityStart).toEqual(mevRespObj.unavailabilityStart);
                expect(vm.mevDetail.unavailabilityEnd).toEqual(mevRespObj.unavailabilityEnd);
                expect(vm.mevDetail.mileage).toEqual(mevRespObj.mileage);
                expect(vm.mevDetail.maxSpeed).toEqual(mevRespObj.maxSpeed);
                expect(vm.mevDetail.contractor).toEqual(mevRespObj.contractor);
                expect(vm.mevDetail.contractorPhoneNumber).toEqual(mevRespObj.contractorPhoneNumber);
                expect(vm.mevDetail.contractStart).toEqual(mevRespObj.contractStart);
                expect(vm.mevDetail.contractEnd).toEqual(mevRespObj.contractEnd);
                expect(vm.mevDetail.contractSupervisor).toEqual(mevRespObj.contractSupervisor);
                expect(vm.mevDetail.contractSupervisorPhoneNumber).toEqual(mevRespObj.contractSupervisorPhoneNumber);
                expect(vm.mevDetail.zone).toEqual(mevRespObj.zone);
                expect(vm.mevDetail.eht).toEqual(mevRespObj.eht);
                expect(vm.mevDetail.tags).toEqual(mevRespObj.tags);
                expect(vm.mevDetail.jobs).toEqual(mevRespObj.jobs);
                done();
            });
        });
    });
})();
