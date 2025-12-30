'use strict';
(function () {
    describe('mevService', function () {
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var service, sessionSvc, cmnSvc, httpSvc, $q, $rootScope;
        
        /* ======================================== Global var definition  ==================================================== */
        var responseObj, mev = {}, mevObj = {}, mevReqObj = {}, errorResponse, hasErrors = false, errorMissingArguments = [], mevReqObjWithNullAtrributesInOptionalFields = {};

        /* ======================================== Service & other modules definitions =========================================== */
        /*
            TBD: Refactoring on this test suite
            1. To support different API request objects, move their definition to the specific test case/suite
               instead of using different mev IDs to differentiate.
            2. Add test cases to verify update of optional attributes from an existing non-null value to a null value.
            3. Move generic parts of the definition for response object to a higher nesting level and 
               update it within the required provider or test case - to make it DRY
            4. Update all object keys to use symbol instead of string
               Ex:{mileage: 12} instead of {"mileage": 12}
        */

        beforeEach(function () {
            mev = {
                id: 3,
                status: 1,
                name: "vehicle 1",
                imageUrl: null,
                eht: {
                    "id": 6,
                    "name": "Deepak EHT6"
                },
                mileage: 21,
                plateNumber: "wb34-1234",
                availability: true,
                unavailabilityStartDate: 1484545502000,
                unavailabilityEndDate: 1484545502000,
                mileage: 21,
                contractor: "Satyaki",
                contractorPhoneNumber: "98-74563210",
                contractSupervisor: "Mohit",
                contractSupervisorPhoneNumber: "13-14567890",
                "notes": [
                    {
                        "message": "EHT working hour 1am-2pm"
                    },
                    {
                        "id": 7,
                        "message": "EHT not working hour"
                    }
                    ],
                "tags": [
                    {
                        "id": 3,
                        "name": "eht tag"
                    }
                    ],
                "zone": {
                    "id": 3,
                    "name": "Zone C"
		        }
            };
            
            mevReqObj = {
                "name": "vehicle 1",
                "plate_number": "wb34-1234",
                "brand": "toyota",
                "status": 1,
                "model": "i10",
                "company_id": 1,
                "mev_status_id": null,
                "availability": true,
                "unavailability_start_date": 1484545502,
                "unavailability_end_date": 1484545502,
                "mileage": 21,
                "contractor_name": "Satyaki",
                "contractor_phone_number": "98-74563210",
                "contract_start_date": 1484545502000,
                "contract_end_date": 1484545502000,
                "contract_supervisor": "Mohit",
                "contract_supervisor_phone": "13-14567890",
                "notes": [
                    {
                        "message": "EHT working hour 1am-2pm"
                    },
                    {
                        "id": 7,
                        "message": "EHT not working hour"
                    }
                    ],
                "tags": [
                    {
                        "id": 3,
                        "name": "eht tag"
                    }
                    ],
                "eht": {
                    "id": 6,
                    "name": "Deepak EHT6"
                },
                "location": {
                  "id": 1,
                  "name": "Kallang Avenue",
                  "attributes": {
                    "location_type": {
                      id: 4,
                      code: "B",
                      name: "Base / Depot"
                    }
                  }
                },
                "zone": {
                    "description": "Zone 1 description",
                    "geometry": "POLYGON((11554034.56162935 149496.33617807023,11554244.763457134 148531.31869596988,11554947.028654505 148865.73069471752,11554411.969456507 149749.53383426488,11554034.56162935 149496.3361780702))",
                    "id": 10000,
                    "name": "Zone 1"
                }
            };
            
            mevReqObjWithNullAtrributesInOptionalFields = {
                "name": "vehicle 1",
                "plate_number": null,
                "brand": null,
                "status":1,
                "model": null,
                "company_id": 1,
                "mev_status_id": null,
                "availability": null,
                "unavailability_start_date": 1484545502000,
                "unavailability_end_date": 1484545502000,
                "mileage": null,
                "contractor": "Satyaki",
                "contractor_phone_number": "98-74563210",
                "contract_start_date": 1484545502000,
                "contract_end_date": 1484545502000,
                "contract_supervisor": "Mohit",
                "contract_supervisor_phone": "13-14567890",
                "notes": null,
                "tags": null,
                "eht": null,
                "zone":null
            };
            
            var zonesList = [
                {
                    "id": 1,
                    "name": "Zone A",
                    "description": "Zone A description",
                    "geometry": "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))"
                },
                {
                    "id": 2,
                    "name": "Zone B",
                    "description": "Zone B description",
                    "geometry": "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))"
                }
            ];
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
                
                $provide.service('commonService', function ($q) {
                    var q = {
                        defer: jasmine.createSpy('defer').and.callFake(function () {
                            return $q.defer();
                        })
                    };

                    var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                        if (obj == null || obj == undefined)
                            return false;
                        else
                            return true;
                    });
                    
                    var getEpochTimeInMs = jasmine.createSpy('getEpochTimeInMs').and.callFake(function (epochDateTime) {
                        var totalNoOfCharForCurrentTimeInSeconds = Number(Math.floor(Date.now() / 1000)).toString().length;
                        var totalNoOfCharForCurrentTimeInMilliseconds = Number(Date.now()).toString().length;
                        if (Number(epochDateTime).toString().length == totalNoOfCharForCurrentTimeInMilliseconds) {
                            return epochDateTime
                        } else if (Number(epochDateTime).toString().length == totalNoOfCharForCurrentTimeInSeconds) {
                            return epochDateTime * 1000
                        } else {
                            throw new TypeError('Parameter passed in is not in seconds or milliseconds: ' + epochDateTime);
                        }
                    });

                    return {
                        isObjPresent: isObjPresent,
                        $q: q,
                        getEpochTimeInMs: getEpochTimeInMs
                    }
                });
                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        responseObj = {
                            status: "OK",
                            message: null,
                            data: {}
                        };

                        if (apiObjKey == 'get_this_mev') {
                            if (idOnUrl == 4) {
                                mevReqObjWithNullAtrributesInOptionalFields.id = 4;
                                responseObj.data = mevReqObjWithNullAtrributesInOptionalFields;
                            } else {
                                mevReqObj.id = 3;
                                responseObj.data = mevReqObj;
                            }
                            return $q.when(responseObj);
                        } else if (apiObjKey == 'get_zones') {
                            responseObj.data = zonesList;
                            return $q.when(responseObj);
                        } else if (apiObjKey == 'create_new_zone') {
                            if (!hasErrors) {
                                responseObj.status = "OK";
                                responseObj.message = "Zone was successfully created.";
                                responseObj.data = 1;

                                return $q.when(responseObj);
                            } else if (hasErrors) {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = errorMissingArguments;

                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'update_mev') {
                            if (!hasErrors) {
                                responseObj.status = "OK";
                                responseObj.message = "Mev was successfully Updated.";
                                responseObj.data = null;

                                return $q.when(responseObj);
                            } else if (hasErrors) {
                                var deferred = $q.defer();

                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = errorMissingArguments;

                                deferred.reject(responseObj);
                                return deferred.promise;
                            }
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
        beforeEach(inject(function (_mevService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _$rootScope_) {
            service = _mevService_;
            sessionSvc = _sessionService_;
            cmnSvc = _commonService_;
            httpSvc = _httpRequestService_;
            $q = _$q_;
            $rootScope = _$rootScope_;
        }));

        /* ======================================== Specs  ==================================================== */
        describe('getMevByIdSvc', function () {

            it('expect to be defined', function () {
                expect(service.getMevByIdSvc).toBeDefined();
            });

            it('expect to call http with get_this_mev', function () {
                var actualResponse, mevId;
                service.getMevByIdSvc(mevId).then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('get_this_mev', undefined, undefined, true, mevId);
            });

            it('expect to retrieve mev details by id', function () {
                var actualResponse, mevId = 3;
                var expectedResponse = {
                    status: 'OK',
                    message: null,
                    data: {
                        "id": 3,
                        "name": "vehicle 1",
                        "plate_number": "wb34-1234",
                        "brand": "toyota",
                        "status": 1,
                        "model": "i10",
                        "company_id": 1,
                        "mev_status_id": null,
                        "availability": true,
                        "unavailability_start_date": 1484545502,
                        "unavailability_end_date": 1484545502,
                        "mileage": 21,
                        "contractor_name": "Satyaki",
                        "contractor_phone_number": "98-74563210",
                        "contract_start_date": 1484545502000,
                        "contract_end_date": 1484545502000,
                        "contract_supervisor": "Mohit",
                        "contract_supervisor_phone": "13-14567890",
                        "notes": [
                            {
                                "message": "EHT working hour 1am-2pm"
                            },
                            {
                                "id": 7,
                                "message": "EHT not working hour"
                            }
                        ],
                        "tags": [
                            {
                                "id": 3,
                                "name": "eht tag"
                            }
                        ],
                        "eht": {
                            "id": 6,
                            "name": "Deepak EHT6"
                        },
                        "location": {
                            "id": 1,
                            "name": "Kallang Avenue",
                            "attributes": {
                                "location_type": {
                                    id: 4,
                                    code: "B",
                                    name: "Base / Depot"
                                }
                            }
                        },
                        "zone": {
                            "description": "Zone 1 description",
                            "geometry": "POLYGON((11554034.56162935 149496.33617807023,11554244.763457134 148531.31869596988,11554947.028654505 148865.73069471752,11554411.969456507 149749.53383426488,11554034.56162935 149496.3361780702))",
                            "id": 10000,
                            "name": "Zone 1"
                        }
                    }
                };
                service.getMevByIdSvc(mevId).then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
                expect(service.mev[mevId].name).toEqual(mev.name);
                expect(service.mev[mevId].plateNumber).toEqual(mev.plateNumber);
                expect(service.mev[mevId].status).toEqual(mev.status);
                expect(service.mev[mevId].contractor).toEqual(mev.contractor);
                expect(service.mev[mevId].contractorPhoneNumber).toEqual(mev.contractorPhoneNumber);
                expect(service.mev[mevId].contractSupervisor).toEqual(mev.contractSupervisor);
                expect(service.mev[mevId].contractSupervisorPhoneNumber).toEqual(mev.contractSupervisorPhoneNumber);
                expect(service.mev[mevId].availability).toEqual(mev.availability);
                expect(service.mev[mevId].unavailabilityStart).toEqual(mev.unavailabilityStartDate);
                expect(service.mev[mevId].unavailabilityEnd).toEqual(mev.unavailabilityEndDate);
            });
            
            it('expect to retrieve mev details by id when optional attributes are null', function () {
                var actualResponse, mevId = 4;
                var expectedResponse = {
                    status: 'OK',
                    message: null,
                    data: {
                        "id": 4,
                        "name": "vehicle 1",
                        "plate_number": null,
                        "brand": null,
                        "status": 1,
                        "model": null,
                        "company_id": 1,
                        "mev_status_id": null,
                        "availability": null,
                        "unavailability_start_date": 1484545502000,
                        "unavailability_end_date": 1484545502000,
                        "mileage": null,
                        "contractor": "Satyaki",
                        "contractor_phone_number": "98-74563210",
                        "contract_start_date": 1484545502000,
                        "contract_end_date": 1484545502000,
                        "contract_supervisor": "Mohit",
                        "contract_supervisor_phone": "13-14567890",
                        "notes": null,
                        "tags": null,
                        "eht": null,
                        "zone": null
                    }
                };
                service.getMevByIdSvc(mevId).then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
                expect(service.mev[mevId].notes.length).toEqual(0);
                expect(service.mev[mevId].tags).toBeUndefined();
                expect(service.mev[mevId].ehts).toBeUndefined();
                expect(service.mev[mevId].zone).toEqual({});      
            });

        });

        describe('updateMevSvc', function () {
            beforeEach(function(){
                mevObj = {
                    "name": "VEHICLE_001",
                    "plate_number": "wb34-1234",
                    "brand": "toyota",
                    "status": 1,
                    "model": "i10",
                    "company_id": 1,
                    "mev_status_id": null,
                    "availability": true,
                    "unavailability_start_date": 1484545502,
                    "unavailability_end_date": 1484545502,
                    "mileage": 21,
                    "contractor": "Satyaki",
                    "contractor_phone_number": "98-74563210",
                    "contract_start_date": 1484545502,
                    "contract_end_date": 1484545502,
                    "contract_supervisor": "Mohit",
                    "contract_supervisor_phone": "13-14567890",
                    "notes": [
                        {
                            "message": "EHT working hour 1am-2pm"
                        },
                        {
                            "id": 7,
                            "message": "EHT not working hour"
                        }
                    ],
                    "tags": [
                        {
                            "id": 3,
                            "name": "eht tag"
                        }
                    ],
                    "ehts": {
                        "id": 6,
                        "name": "Deepak EHT6"
                    }
                };
            });

            it('expect to be defined', function () {
                expect(service.updateMevSvc()).toBeDefined();
            });

            it('expect to call http with update_mev', function () {
                var actualResponse, mevId = 1;

                service.updateMevSvc(mevReqObj, mevId).then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('update_mev', undefined, mevReqObj, true, mevId);
            });

            it('expect to update a particular mev details', function () {
                var actualResponse, mevId, expectedResponse;
                mevId = 1;

                service.updateMevSvc(mevReqObj, mevId).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Mev was successfully Updated.",
                    "data": null
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to fail mev update when contractor details is null', function () {
                var actualResponse, mevId, expectedResponse, errorResponse;
                hasErrors = true;
                mevObj["contractor"] = null;
                mevObj["contractor_phone_number"] = null;
                mevObj["contract_start_date"] = null;
                mevObj["contract_end_date"] = null;
                mevObj["contract_supervisor"] = null;
                mevObj["contract_supervisor_phone"] = null;
                mevId = 3;

                errorMissingArguments = [];
                errorMissingArguments.push("Contractor can't be blank", "Contractor phone number can't be blank", "Contract supervisor can't be blank", "Contract supervisor phone can't be blank", "Contract start date can't be blank", "Contract end date can't be blank");

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };

                service.updateMevSvc(mevObj, mevId).then(function (data) {
                    actualResponse = data;
                }, function (response) {
                    errorResponse = response;
                });

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });

            it('expect to fail mev update when name is blank', function () {
                var actualResponse, mevId, expectedResponse, errorResponse;
                hasErrors = true;
                mevObj ["name"] = null;
                mevId = 3;

                errorMissingArguments = [];
                errorMissingArguments.push("Name can't be blank");

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };

                service.updateMevSvc(mevObj, mevId).then(function (data) {
                    actualResponse = data;
                }, function (response) {
                    errorResponse = response;
                });

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
            
            it('expect to fail mev update when phone number format does not match', function () {
                var actualResponse, mevId, expectedResponse, errorResponse;
                hasErrors = true;
                mevObj["contractor_phone_number"] = "9874563210";
                mevId = 3;

                errorMissingArguments = [];
                errorMissingArguments.push("Phone number has invalid format");

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };

                service.updateMevSvc(mevObj, mevId).then(function (data) {
                    actualResponse = data;
                }, function (response) {
                    errorResponse = response;
                });

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
        });

        describe('getZonesSvc', function () {

            it('expect to be defined', function () {
                expect(service.getZonesSvc()).toBeDefined();
            });

            it('expect to call http with get_zones', function () {
                var actualResponse;

                service.getZonesSvc().then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('get_zones', undefined, undefined, true, undefined);
            });

            it('expect to return all zones', function () {
                var actualResponse, expectedResponse;
                
                expectedResponse = {
                    "status": "OK",
                    "message": null,
                    "data": [{
                        "id": 1,
                        "name": "Zone A",
                        "description": "Zone A description",
                        "geometry": "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))"
                    }, {
                        "id": 2,
                        "name": "Zone B",
                        "description": "Zone B description",
                        "geometry": "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))"
                    }]
                };
                service.getZonesSvc().then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });
        });
        
        describe('createZoneSvc', function () {

            it('expect to be defined', function () {
                expect(service.createZoneSvc()).toBeDefined();
            });
            
            it('expect to call http with create_new_zone', function () {
                var actualResponse, zoneObj = {};

                service.createZoneSvc(zoneObj).then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('create_new_zone', undefined, zoneObj, true, undefined);
            });

            it('expect to create a new zone', function () {
                var actualResponse, zoneObj, expectedResponse;
                zoneObj = {
                    "name": "Zone A",
                    "description": "Zone A description",
                    "geometry": "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))",
                    "created_at": "2017-01-02T09:43:05.870Z",
                    "updated_at": "2017-01-02T09:51:37.325Z",
                    "user_id": 1
                };
                expectedResponse = {
                    "status": "OK",
                    "message": "Zone was successfully created.",
                    "data": 1
                };

                service.createZoneSvc(zoneObj).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });
            
            it('expect to fail when creating a new zone without geometry', function () {
                var actualResponse, zoneObj, errorResponse, expectedResponse;
                hasErrors = true;
                zoneObj = {
                    "name": "Zone A",
                    "description": "Zone A description",
                    "geometry": null,
                    "updated_at": "2017-01-02T09:51:37.325Z",
                };
                
                errorMissingArguments = [];
                errorMissingArguments.push("Geometry can't be blank");
                
                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };
                
                service.createZoneSvc(zoneObj).then(function (data) {
                    actualResponse = data;
                },function (response) {
                    errorResponse = response;
                });

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
            
            it('expect to fail when creating a new zone without name', function () {
                var actualResponse, zoneObj, errorResponse, expectedResponse;
                hasErrors = true;
                zoneObj = {
                    "name": null,
                    "description": "Zone A description",
                    "geometry": "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))",
                    "updated_at": "2017-01-02T09:51:37.325Z",
                };
                
                errorMissingArguments = [];
                errorMissingArguments.push("Name can't be blank");
                
                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };
                
                service.createZoneSvc(zoneObj).then(function (data) {
                    actualResponse = data;
                },function (response) {
                    errorResponse = response;
                });

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
        });
    })
})();
