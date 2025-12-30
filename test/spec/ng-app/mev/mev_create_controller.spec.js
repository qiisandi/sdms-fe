'use strict';
(function () {
    describe('mevCreateController', function () {

        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var vm, sessionSvc, cmnSvc, $q, $rootScope, eventsService, assetService, rootService, translationHelper, mevService, scope, $translate, $stateParams, $controller, $injector;

        /* ======================================== Global var definition  ==================================================== */
        var mevUpdatedSuccessResp, zoneCreateSuccessResp, formDirectiveObj = {},
            hasErrors = false;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {

            var zonesList = [
                {
                    "id": 1,
                    "name": "Zone A",
                    "description": "Zone A description"
                },
                {
                    "id": 2,
                    "name": "Zone B",
                    "description": "Zone B description",
                }
              ];

            var ehtsList = [{
                    "id": 10020,
                    "name": "Satyaki EHT2",
                    "image_url": null,
                    "status": 1,
                    "company": {
                        "id": 10000,
                        "name": "Quantum Inventions Development Center"
                    },
                    "mevs": null
                },
                {
                    "id": 10040,
                    "name": "Satyaki EHT3",
                    "image_url": null,
                    "status": 1,
                    "company": {
                        "id": 10000,
                        "name": "Quantum Inventions Development Center"
                    },
                    "mevs": {
                        "id": 10022,
                        "name": "vehicle_SUV"
                    }
                },
                {
                    "id": 6,
                    "name": "Deepak EHT1",
                    "image_url": null,
                    "status": 1,
                    "company": {
                        "id": 10000,
                        "name": "Quantum Inventions Development Center"
                    },
                    "mevs": null
            }];

            var mevsList = [
                {
                    "id": 1,
                    "image_url": null,
                    "name": "vehic112345",
                    "company": {
                        "id": 1,
                        "name": "Quantum Inventions Development Center"
                    },
                    "plate_number": "wb34-1234",
                    "status": 1,
                    "brand": "toyota",
                    "model": "i10",
                    "color": "red",
                    "fuel_type": "diesel",
                    "availability": 1,
                    "unavailability_start_date": "1484545502",
                    "unavailability_end_date": "1484545502",
                    "mileage": 21,
                    "max_speed": 25,
                    "contractor": "Deepak",
                    "contractor_phone_number": "98-74563210",
                    "contract_start_date": "1484545502",
                    "contract_end_date": "1484545502",
                    "contract_supervisor": "Mohit",
                    "contract_supervisor_phone": "13-45678900",
                    "paired_fos": [],
                    "tags": [],
                    "eht": null,
                    "notes": [{
                        "id": 2,
                        "message": "EHT not working hour",
                        "created_by": null,
                        "created_at": 1486106639
		                      }, {
                        "id": 1,
                        "message": "EHT working hour 1am-2pm",
                        "created_by": null,
                        "created_at": 1486106639
		                      }],
                    "jobs": [],
                    "zone": {
                        "description": "Zone 1 description",
                        "geometry": "POLYGON((11554034.56162935 149496.33617807023,11554244.763457134 148531.31869596988,11554947.028654505 148865.73069471752,11554411.969456507 149749.53383426488,11554034.56162935 149496.3361780702))",
                        "id": 10000,
                        "name": "Zone 1"
                    }
                }
            ];
            module(function ($provide) {

                $provide.service('sessionService', function () {

                    var stateObj = {
                        leftMenuItems: [],
                        leftSideMenuStates: {},
                        toOpenTab: {}
                    };

                    var permissionObj = {
                        permissions: {
                            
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

                    return {
                        event_stateModified: event_stateModified
                    }
                });

                $provide.service('assetService', function () {

                    var getEhtsSvc = jasmine.createSpy('getEhtsSvc').and.callFake(function () {
                        return $q.when(ehtsList);
                    });

                    return {
                        getEhtsSvc: getEhtsSvc,
                    };
                });

                $provide.service('rootService', function () {
                    var goToPage = jasmine.createSpy('goToPage').and.callFake(function (stateName) {
                        return stateName;
                    });

                    return {
                        goToPage: goToPage
                    }
                });

                $provide.service('mevService', function ($q) {
                    var mevRespObj = [
                        {
                            "id": 1,
                            "image_url": null,
                            "name": "vehic112345",
                            "company": {
                                "id": 1,
                                "name": "Quantum Inventions Development Center"
                            },
                            "plate_number": "wb34-1234",
                            "status": 1,
                            "brand": "toyota",
                            "model": "i10",
                            "color": "red",
                            "fuel_type": "diesel",
                            "availability": 1,
                            "unavailability_start_date": "1484545502",
                            "unavailability_end_date": "1484545502",
                            "mileage": 21,
                            "max_speed": 25,
                            "contractor": "Deepak",
                            "contractor_phone_number": "98-74563210",
                            "contract_start_date": "1484545502",
                            "contract_end_date": "1484545502",
                            "contract_supervisor": "Mohit",
                            "contract_supervisor_phone": "13-45678900",
                            "paired_fos": [],
                            "tags": [],
                            "eht": null,
                            "notes": [{
                                "id": 2,
                                "message": "EHT not working hour",
                                "created_by": null,
                                "created_at": 1486106639
		                          }, {
                                "id": 1,
                                "message": "EHT working hour 1am-2pm",
                                "created_by": null,
                                "created_at": 1486106639
		                    }],
                            "jobs": [],
                            "zone": {
                                "description": "Zone 1 description",
                                "geometry": "POLYGON((11554034.56162935 149496.33617807023,11554244.763457134 148531.31869596988,11554947.028654505 148865.73069471752,11554411.969456507 149749.53383426488,11554034.56162935 149496.3361780702))",
                                "id": 10000,
                                "name": "Zone 1"
                            }
                        }
                    ];

                    mevUpdatedSuccessResp = {
                        "status": "OK",
                        "message": "MEV was successfully Updated.",
                        "data": null
                    };

                    var getMevByIdSvc = jasmine.createSpy('getMevByIdSvc').and.callFake(function () {
                        var responseObj = {};
                        if (!hasErrors) {
                            return $q.when(mevRespObj);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });

                    var updateMevSvc = jasmine.createSpy('updateMevSvc').and.callFake(function () {
                        var responseObj = {};
                        if (!hasErrors) {
                            return $q.when(mevUpdatedSuccessResp);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });

                    var getZonesSvc = jasmine.createSpy('getZonesSvc').and.callFake(function () {
                        return $q.when(zonesList);
                    });

                    var createZoneSvc = jasmine.createSpy('createZoneSvc').and.callFake(function () {
                        return $q.when(zoneCreateSuccessResp);
                    });

                    return {
                        mev: mevRespObj,
                        getMevByIdSvc: getMevByIdSvc,
                        updateMevSvc: updateMevSvc,
                        getZonesSvc: getZonesSvc,
                        createZoneSvc: createZoneSvc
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

                    var parsePhoneNumber = jasmine.createSpy('parsePhoneNumber').and.callThrough();

                    var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                        if (obj == null || obj == undefined)
                            return false;
                        else
                            return true;
                    });

                    var openModal = jasmine.createSpy('openModal').and.callFake(function (modalName, modalObj, dataObj) {
                        return;
                    });
                    
                    var processErrorAndShowModal = jasmine.createSpy('processErrorAndShowModal').and.callFake(function (err) {
                        openModal();
                    });

                    var getPhoneNumberWithoutCountryCode = jasmine.createSpy('getPhoneNumberWithoutCountryCode').and.callThrough();

                    var resizeMap = jasmine.createSpy('resizeMap');

                    return {
                        loadingMode: loadingMode,
                        isObjPresent: isObjPresent,
                        openModal: openModal,
                        processErrorAndShowModal: processErrorAndShowModal,
                        resizeMap: resizeMap,
                        parsePhoneNumber: parsePhoneNumber,
                        getPhoneNumberWithoutCountryCode: getPhoneNumberWithoutCountryCode
                    };
                });

                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        var responseObj = {
                            status: "OK",
                            message: null,
                            data: {}
                        };

                        if (apiObjKey == 'get_this_mev') {
                            responseObj.data = mev;
                            return $q.when(responseObj);
                        } else if (apiObjKey == 'get_this_mev_jobs') {
                            responseObj.data = mevJobsList;
                            return $q.when(responseObj);
                        } else if (apiObjKey == 'get_zones') {
                            responseObj.data = zonesList;
                            return $q.when(responseObj);
                        } else if (apiObjKey == 'create_new_zone') {
                            responseObj.message = "Zone was successfully created.";
                            responseObj.data = 1;
                            return $q.when(responseObj);
                        } else if (apiObjKey == 'update_mev') {
                            responseObj.message = "Mev was successfully Updated.";
                            responseObj.data = null;
                            return $q.when(responseObj);
                        } else {
                            return $q.reject('Error');
                        }
                    });
                    return {
                        http: http
                    };
                })
            });
            module('mev');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_$injector_) {
            $injector = _$injector_;
        }));

        /* ======================================== Specs  ==================================================== */
        describe('createNewMev', function () {

            beforeEach(function (done) {
                var _$translate_ = {
                    use: jasmine.createSpy('$translate.use')
                };
                var _$stateParams_ = {
                    dataId: 1,
                    isEdit: true
                };

                sessionSvc = $injector.get('sessionService');
                assetService = $injector.get('assetService');
                cmnSvc = $injector.get('commonService');
                $q = $injector.get('$q');
                $rootScope = $injector.get('$rootScope');
                $controller = $injector.get('$controller');
                scope = $rootScope.$new();
                translationHelper = $injector.get('translationHelper');
                eventsService = $injector.get('eventsService');
                $translate = $injector.get('$translate');
                rootService = $injector.get('rootService');
                $stateParams = $injector.get('$stateParams');
                mevService = $injector.get('mevService');

                vm = $controller('mevCreateController', {
                    $scope: scope,
                    $stateParams: _$stateParams_
                });

                mevService.mev[_$stateParams_.dataId] = formDirectiveObj;
                $rootScope.$digest();

                vm.misc.isEdit = true;
                jasmine.clock().install();
                formDirectiveObj = {
                    "imageUrl": null,
                    "name": "vehic112346",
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
                    "baseLocation": {
                        "locationId": 10000
                    },
                    "eht": {
                        "id": 6,
                        "name": "Deepak EHT6"
                    },
                    "mevGroups": [
                        {
                            "id": 1,
                            "name": "Job tag"
                        }
                    ],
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

                done();
            });

            afterEach(function () {
                jasmine.clock().uninstall();
            });

            it('expect to be defined', function () {
                expect(vm.createNewMev).toBeDefined();
            });

            it('expect mevDetail to be defined', function () {
                expect(vm.misc.mevDetail).toBeDefined();
            });

            it('expect zone to be defined', function () {
                expect(mevService.mev[0].zone).toBeDefined();
            });

            it('expect edit mode to be enabled', function () {
                expect(vm.misc.isEdit).toEqual(true);
            });

            it('expect to call getMevByIdSvc with data id', function (done) {
                $rootScope.$digest();
                expect(mevService.getMevByIdSvc).toHaveBeenCalledWith(1);
                done();
            });

            it('expect to populate notes data in form object', function (done) {
                vm.createNewMev(formDirectiveObj);
                $rootScope.$digest();

                vm.formObj.formList.forEach(function (container) {
                    container.forEach(function (e1) {
                    if (e1.type == 'notes') {
                        expect(vm.misc.mevDetail['notes']).toBeDefined();
                        expect(vm.misc.mevDetail['notes'].length).toEqual(formDirectiveObj.notes.length);
                    }
                    });
                });

                done(); // ✅ call once, after everything
            });


            it('expect vm.misc.mevDetail to be populated with passed object values', function (done) {
                vm.createNewMev(formDirectiveObj);
                vm.formObj.dataId = 1;
                jasmine.clock().tick(1001);
                $rootScope.$digest();
                expect(vm.misc.mevDetail.name).toEqual(formDirectiveObj.name);
                expect(vm.misc.mevDetail.plateNumber).toEqual(formDirectiveObj.plateNumber);
                expect(vm.misc.mevDetail.brand).toEqual(formDirectiveObj.brand);
                expect(vm.misc.mevDetail.model).toEqual(formDirectiveObj.model);
                expect(vm.misc.mevDetail.status).toEqual(formDirectiveObj.status);
                expect(vm.misc.mevDetail.unavailabilityStart).toEqual(formDirectiveObj.unavailabilityStart);
                expect(vm.misc.mevDetail.unavailabilityEnd).toEqual(formDirectiveObj.unavailabilityEnd);
                expect(vm.misc.mevDetail.mileage).toEqual(formDirectiveObj.mileage);
                expect(vm.misc.mevDetail.maxSpeed).toEqual(formDirectiveObj.maxSpeed);
                expect(vm.misc.mevDetail.contractor).toEqual(formDirectiveObj.contractor);
                expect(vm.misc.mevDetail.contractorPhoneNumber).toEqual(formDirectiveObj.contractorPhoneNumber);
                expect(vm.misc.mevDetail.contractStart).toEqual(formDirectiveObj.contractStart);
                expect(vm.misc.mevDetail.contractEnd).toEqual(formDirectiveObj.contractEnd);
                expect(vm.misc.mevDetail.contractSupervisor).toEqual(formDirectiveObj.contractSupervisor);
                expect(vm.misc.mevDetail.contractSupervisorPhoneNumber).toEqual(formDirectiveObj.contractSupervisorPhoneNumber);
                expect(vm.misc.mevDetail.zone).toEqual(formDirectiveObj.zone);
                expect(vm.misc.mevDetail.eht).toEqual(formDirectiveObj.eht);
                expect(vm.misc.mevDetail.tags).toEqual(formDirectiveObj.tags);
                expect(vm.misc.mevDetail.jobs).toEqual(formDirectiveObj.jobs);

                done();
            });

            it('expect update mev to be successful and goto detail view', function (done) {
                vm.createNewMev(formDirectiveObj);
                vm.formObj.dataId = 3;
                jasmine.clock().tick(1001);
                $rootScope.$digest();
                expect(rootService.goToPage).toHaveBeenCalledWith('root.mev_detail', 1, 1, vm.formObj.dataId, true);
                done();
            });

            it('expect update mev to fail due to api error and show error modal', function (done) {
                hasErrors = true;
                vm.createNewMev(formDirectiveObj);
                vm.formObj.dataId = 3;
                jasmine.clock().tick(1001);
                $rootScope.$digest();
                expect(cmnSvc.processErrorAndShowModal).toHaveBeenCalledWith(jasmine.any(Object));
                done();
            });

            it('expect to watch new zone addition and refresh zone dropdown list', function (done) {
                mevService.newZoneAdded = true;
                $rootScope.$digest();
                expect(mevService.getZonesSvc).toHaveBeenCalled();
                done();
            });
        });

        describe('Mev create controller with existing mev service data', function () {

            beforeEach(function (done) {
                var _$translate_ = {
                    use: jasmine.createSpy('$translate.use')
                };
                var _$stateParams_ = {
                    dataId: 0,
                    isEdit: true
                };

                formDirectiveObj = {
                    "imageUrl": null,
                    "name": "vehic112346",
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
                    "baseLocation": {
                        "locationId": 10000
                    },
                    "eht": {
                        "id": 6,
                        "name": "Deepak EHT6"
                    },
                    "mevGroups": [
                        {
                            "id": 1,
                            "name": "Job tag"
                        }
                    ],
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

                assetService = $injector.get('assetService');
                cmnSvc = $injector.get('commonService');
                $q = $injector.get('$q');
                $rootScope = $injector.get('$rootScope');
                $controller = $injector.get('$controller');
                scope = $rootScope.$new();
                translationHelper = $injector.get('translationHelper');
                eventsService = $injector.get('eventsService');
                $translate = $injector.get('$translate');
                rootService = $injector.get('rootService');
                $stateParams = $injector.get('$stateParams');
                mevService = $injector.get('mevService');
                formDirectiveObj.name = "New Dummy Name";
                mevService.mev[_$stateParams_.dataId] = formDirectiveObj;

                vm = $controller('mevCreateController', {
                    $scope: scope,
                    $stateParams: _$stateParams_
                });

                $rootScope.$digest();
                vm.misc.isEdit = true;
                jasmine.clock().install();
                done();
            });

            afterEach(function () {
                jasmine.clock().uninstall();
            });

            it('expect vm.misc.mevDetail to be populated with service object values', function (done) {
                vm.createNewMev(formDirectiveObj);
                vm.formObj.dataId = 0;
                jasmine.clock().tick(1001);
                $rootScope.$digest();
                expect(vm.misc.mevDetail.name).toEqual(formDirectiveObj.name);
                expect(vm.misc.mevDetail.plateNumber).toEqual(formDirectiveObj.plateNumber);
                expect(vm.misc.mevDetail.brand).toEqual(formDirectiveObj.brand);
                expect(vm.misc.mevDetail.model).toEqual(formDirectiveObj.model);
                expect(vm.misc.mevDetail.status).toEqual(formDirectiveObj.status);
                expect(vm.misc.mevDetail.unavailabilityStart).toEqual(formDirectiveObj.unavailabilityStart);
                expect(vm.misc.mevDetail.unavailabilityEnd).toEqual(formDirectiveObj.unavailabilityEnd);
                expect(vm.misc.mevDetail.mileage).toEqual(formDirectiveObj.mileage);
                expect(vm.misc.mevDetail.maxSpeed).toEqual(formDirectiveObj.maxSpeed);
                expect(vm.misc.mevDetail.contractor).toEqual(formDirectiveObj.contractor);
                expect(vm.misc.mevDetail.contractorPhoneNumber).toEqual(formDirectiveObj.contractorPhoneNumber);
                expect(vm.misc.mevDetail.contractStart).toEqual(formDirectiveObj.contractStart);
                expect(vm.misc.mevDetail.contractEnd).toEqual(formDirectiveObj.contractEnd);
                expect(vm.misc.mevDetail.contractSupervisor).toEqual(formDirectiveObj.contractSupervisor);
                expect(vm.misc.mevDetail.contractSupervisorPhoneNumber).toEqual(formDirectiveObj.contractSupervisorPhoneNumber);
                expect(vm.misc.mevDetail.zone).toEqual(formDirectiveObj.zone);
                expect(vm.misc.mevDetail.eht).toEqual(formDirectiveObj.eht);
                expect(vm.misc.mevDetail.tags).toEqual(formDirectiveObj.tags);
                expect(vm.misc.mevDetail.jobs).toEqual(formDirectiveObj.jobs);

                formDirectiveObj.eht = null;
                vm.createNewMev(formDirectiveObj);
                vm.formObj.dataId = 2;
                jasmine.clock().tick(1001);
                $rootScope.$digest();
                expect(vm.misc.mevDetail.eht).toEqual(formDirectiveObj.eht);
                done();
            });
        });
    });

})();
