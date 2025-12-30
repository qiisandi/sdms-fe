'use strict';
(function () {
    describe('ehtService', function () {
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var service, sessionSvc, cmnSvc, httpSvc, $q, $rootScope;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj, errorResponse, hasErrors = false,
            errorMissingArguments = [],
            isProcessed = false,
            ehtReqObj, ehtObj, ehtObjWithoutProcess;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {
            ehtObj = {
                status: "OK",
                message: null,
                data: {
                    "id": 1,
                    "name": "Satyaki EHT17",
                    "imageUrl": null,
                    "availability": true,
                    "unavailabilityStart": 1489476337,
                    "unavailabilityEnd": 1489476437,
                    "contractor": "Mohit",
                    "contractorNumber": "78-94561230",
                    "contractStartDate": 1489476137,
                    "contractEndDate": 1489476137,
                    "contractSupervisor": "Arun",
                    "contractSupervisorPhoneNumber": "98-76541230",
                    "status": 1,
                    "statusString": "ASSETS.MISC.AVAILABLE_STATUS",
                    "notes": [
                        {
                            "id": 12,
                            "message": "Eht working hour 1am-2pm",
                            "createdBy": "Satyaki",
                            "createdAt": 1479280938
                    },
                        {
                            "id": 13,
                            "message": "Eht not working hour",
                            "createdBy": "Satyaki",
                            "createdAt": 1479279109
                    },
                        {
                            "id": 14,
                            "message": "Eht working hour 10am-2pm",
                            "createdBy": "Satyaki",
                            "createdAt": 1479279109
                    }
                ],
                    "tags": [
                        {
                            "id": 3,
                            "name": "eht tag"
                    }
                ],
                    "mevs": [
                        {
                            "id": 1,
                            "name": "vehicle 1"
                    },
                        {
                            "id": 2,
                            "name": "vehicle 2"
                    }
                ]
                }
            };
            ehtObjWithoutProcess = {
                "id": 1,
                "name": "Satyaki EHT17",
                "image_url": null,
                "availability": false,
                "unavailability_start_date": 1489476337000,
                "unavailability_end_date": 1489476437000,
                "contractor_name": "Mohit",
                "contractor_phone_number": "78-94561230",
                "contract_start_date": 1489476137000,
                "contract_end_date": 1489476137000,
                "contract_supervisor": "Arun",
                "contract_supervisor_phone": "98-76541230",
                "status": 0,
                "notes": [
                    {
                        "id": 12,
                        "message": "Eht working hour 1am-2pm",
                        "created_by": "Satyaki",
                        "created_at": 1479280938
                    },
                    {
                        "id": 13,
                        "message": "Eht not working hour",
                        "created_by": "Satyaki",
                        "created_at": 1479279109
                    },
                    {
                        "id": 14,
                        "message": "Eht working hour 10am-2pm",
                        "created_by": "Satyaki",
                        "created_at": 1479279109
                    }
                ],
                "tags": [
                    {
                        "id": 3,
                        "name": "eht tag"
                    }
                ],
                "mevs": [
                    {
                        "id": 1,
                        "name": "vehicle 1"
                    },
                    {
                        "id": 2,
                        "name": "vehicle 2"
                    }
                ]
            };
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

                        if (apiObjKey == 'get_this_eht') {
                            responseObj.data = ehtObjWithoutProcess;
                            return $q.when(responseObj);

                        } else if (apiObjKey == 'update_eht') {
                            if (!hasErrors) {
                                responseObj.message = "Eht was successfully Updated.";
                                responseObj.data = null;
                                return $q.when(responseObj);
                            } else if (hasErrors) {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = errorMissingArguments;
                                return $q.reject(responseObj);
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
            module('eht');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_ehtService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _$rootScope_) {
            service = _ehtService_;
            sessionSvc = _sessionService_;
            cmnSvc = _commonService_;
            httpSvc = _httpRequestService_;
            $q = _$q_;
            $rootScope = _$rootScope_;
        }));

        /* ======================================== Specs  ==================================================== */
        describe('getEhtByIdSvc', function () {
            it('expect to be defined', function () {
                expect(service.getEhtByIdSvc).toBeDefined();
            });

            it('expect to be called with get_this_eht', function () {
                var ehtId = 1,
                    actualResponse;
                service.getEhtByIdSvc(ehtId).then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('get_this_eht', undefined, undefined, true, ehtId);
            });

            it('expect to get eht by id', function (done) {
                var ehtId = 1,
                    actualResponse;
                var expectedResponse = {
                    status: 'OK',
                    message: null,
                    data: {
                        "id": 1,
                        "name": "Satyaki EHT17",
                        "imageUrl": null,
                        "availability": true,
                        "unavailabilityStart": 1489476337,
                        "unavailabilityEnd": 1489476437,
                        "contractor": "Mohit",
                        "contractorNumber": "78-94561230",
                        "contractStartDate": 1489476137,
                        "contractEndDate": 1489476137,
                        "contractSupervisor": "Arun",
                        "contractSupervisorPhoneNumber": "98-76541230",
                        "status": 1,
                        "statusString": "ASSETS.MISC.AVAILABLE_STATUS",
                        "notes": [
                            {
                                "id": 12,
                                "message": "Eht working hour 1am-2pm",
                                "createdBy": "Satyaki",
                                "createdAt": 1479280938
                            },
                            {
                                "id": 13,
                                "message": "Eht not working hour",
                                "createdBy": "Satyaki",
                                "createdAt": 1479279109
                            },
                            {
                                "id": 14,
                                "message": "Eht working hour 10am-2pm",
                                "createdBy": "Satyaki",
                                "createdAt": 1479279109
                            }
                        ],
                        "tags": [
                            {
                                "id": 3,
                                "name": "eht tag"
                            }
                        ],
                        "mevs": [
                            {
                                "id": 1,
                                "name": "vehicle 1"
                            },
                            {
                                "id": 2,
                                "name": "vehicle 2"
                            }
                        ]
                    }
                };
                service.getEhtByIdSvc(ehtId).then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(ehtObj).toEqual(expectedResponse);
                done();
            });

            it('expect eht service variable to get populated', function (done) {
                var ehtId = 1,
                    actualResponse;
                service.getEhtByIdSvc(ehtId).then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(service.eht[1].id).toEqual(1);
                expect(service.eht[1].name).toEqual('Satyaki EHT17');
                expect(service.eht[1].availability).toEqual(false);
                expect(service.eht[1].unavailabilityStart).toEqual(1489476337000);
                expect(service.eht[1].unavailabilityEnd).toEqual(1489476437000);
                expect(service.eht[1].status).toEqual(0);
                expect(service.eht[1].statusString).toEqual('ASSETS.MISC.UNAVAILABLE_STATUS');
                expect(service.eht[1].contractor).toEqual('Mohit');
                expect(service.eht[1].contractorNumber).toEqual('78-94561230');
                expect(service.eht[1].contractStartDate).toEqual(1489476137000);
                expect(service.eht[1].contractEndDate).toEqual(1489476137000);
                expect(service.eht[1].contractSupervisor).toEqual('Arun');
                expect(service.eht[1].contractSupervisorPhoneNumber).toEqual('98-76541230');
                expect(service.eht[1].mevs.length).toEqual(2);
                expect(service.eht[1].notes.length).toEqual(3);
                done();
            });
        });

        describe('updateEhtSvc', function () {
            beforeEach(function () {
                ehtReqObj = {
                    "id": 1,
                    "name": "Satyaki EHT17",
                    "image_url": null,
                    "availability": true,
                    "unavailability_start_date": 1489476337,
                    "unavailability_end_date": 1489476437,
                    "contractor": "Mohit",
                    "contractor_phone_number": "78-94561230",
                    "contract_start_date": 1489476137,
                    "contract_end_date": 1489476137,
                    "contract_supervisor": "Arun",
                    "contract_supervisor_phone": "98-76541230",
                    "status": 0,
                    "notes": [
                        {
                            "id": 12,
                            "message": "Eht working hour 1am-2pm",
                            "created_by": "Satyaki",
                            "created_at": 1479280938
                        },
                        {
                            "id": 13,
                            "message": "Eht not working hour",
                            "created_by": "Satyaki",
                            "created_at": 1479279109
                        },
                        {
                            "id": 14,
                            "message": "Eht working hour 10am-2pm",
                            "created_by": "Satyaki",
                            "created_at": 1479279109
                        }
                    ],
                    "tags": [
                        {
                            "id": 3,
                            "name": "eht tag"
                        }
                    ]
                };
            });

            it('expect to be defined', function () {
                expect(service.updateEhtSvc).toBeDefined();
            });

            it('expect to be called with update_eht', function () {
                var ehtId = 1,
                    actualResponse;
                service.updateEhtSvc(ehtReqObj, ehtId).then(function (data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('update_eht', undefined, jasmine.any(Object), true, ehtId);
            });

            it('expect to update eht', function () {
                var actualResponse, ehtId = 1,
                    expectedResponse;

                service.updateEhtSvc(ehtReqObj, ehtId).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Eht was successfully Updated.",
                    "data": null
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to update eht with optional param set to null', function () {
                var actualResponse, ehtId = 1,
                    expectedResponse;
                ehtReqObj.unavailability_start_date = null;
                ehtReqObj.unavailability_end_date = null;
                ehtReqObj.availability = null;
                ehtReqObj.notes = null;
                ehtReqObj.tags = null;

                service.updateEhtSvc(ehtReqObj, ehtId).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Eht was successfully Updated.",
                    "data": null
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect update to fail when name is null', function () {
                var actualResponse, errorResponse, ehtId = 1,
                    expectedResponse;
                hasErrors = true;
                ehtReqObj.name = null;
                errorMissingArguments = [];
                errorMissingArguments.push("Name can't be blank");

                service.updateEhtSvc(ehtReqObj, ehtId).then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": [
                        "Name can't be blank"
                    ]
                };

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });

            it('expect update to fail when name is not unique', function () {
                var actualResponse, errorResponse, ehtId = 1,
                    expectedResponse;
                hasErrors = true;
                ehtReqObj.name = 'Existing_Name';
                errorMissingArguments = [];
                errorMissingArguments.push("Name has already been taken");

                service.updateEhtSvc(ehtReqObj, ehtId).then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": [
                        "Name has already been taken"
                    ]
                };

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });

            it('expect update to fail when phone number has wrong format', function () {
                var actualResponse, errorResponse, ehtId = 1,
                    expectedResponse;
                hasErrors = true;
                ehtReqObj.contractor_phone_number = '1234567890';
                ehtReqObj.contract_supervisor_phone = '7894561230';
                errorMissingArguments = [];
                errorMissingArguments.push("Contract supervisor phone has invalid format");
                errorMissingArguments.push("Contractor phone number has invalid format");

                service.updateEhtSvc(ehtReqObj, ehtId).then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": [
                        "Contract supervisor phone has invalid format",
                        "Contractor phone number has invalid format"
                    ]
                };

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });

            it('expect update to fail when contractor details are not given', function () {
                var actualResponse, errorResponse, ehtId = 1,
                    expectedResponse;
                hasErrors = true;

                ehtReqObj.contractor = null;
                ehtReqObj.contractor_phone_number = null;
                ehtReqObj.contract_start_date = null;
                ehtReqObj.contract_end_date = null;
                ehtReqObj.contract_supervisor = null;
                ehtReqObj.contract_supervisor_phone = null,

                    errorMissingArguments = [];
                errorMissingArguments.push("Contractor can't be blank");
                errorMissingArguments.push("Contractor phone number can't be blank");
                errorMissingArguments.push("Contractor phone number has invalid format");
                errorMissingArguments.push("Contract supervisor can't be blank");
                errorMissingArguments.push("Contract supervisor phone can't be blank");
                errorMissingArguments.push("Contract supervisor phone has invalid format");
                errorMissingArguments.push("Contract start date can't be blank");
                errorMissingArguments.push("Contract end date can't be blank");


                service.updateEhtSvc(ehtReqObj, ehtId).then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": [
                        "Contractor can't be blank",
                        "Contractor phone number can't be blank",
                        "Contractor phone number has invalid format",
                        "Contract supervisor can't be blank",
                        "Contract supervisor phone can't be blank",
                        "Contract supervisor phone has invalid format",
                        "Contract start date can't be blank",
                        "Contract end date can't be blank"
                    ]
                };

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
        });
    });
})();
