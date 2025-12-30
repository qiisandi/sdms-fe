'use strict';
(function () {
    describe('pairService', function () {
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var service, sessionSvc, cmnSvc, httpSvc, $q, $rootScope;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj, errorResponse, hasErrors = false,
            errorMissingArguments = [],
            pairObj, withOutProcess = false;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {
            var pairRespObj = {
                "id": 10000,
                "status": 1,
                "mev": {
                    "id": 10000,
                    "name": "vehic1124900"
                },
                "fieldOperator": {
                    "id": 10001,
                    "name": "FO0 3310001100"
                },
                "eht": {
                    "id": 10000,
                    "name": "EHT1"
                },
                "statusString": "ASSETS.MISC.AVAILABLE_STATUS",
                "startDate": 1480595507,
                "endDate": 1480595507,
                createdAt: 1480595507
            };

            var pairRespObjWithoutProcess = {
                "id": 1,
                "status": 0,
                "mev": {
                    "id": 3,
                    "name": "vehicle 100"
                },
                "field_operator": {
                    "id": 1,
                    "name": "FO 1"
                },
                "eht": {
                    "id": 1,
                    "name": "EHT 1"
                },
                "notes": [{
                    "id": 94,
                    "message": "Pair working hour 10am-2pm"
                        }],
                "start_date": 1480595507,
                "end_date": 1480595507,
                created_at: 1480595507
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
                        getEpochTimeInMs: getEpochTimeInMs,
                        $q: q
                    }
                });

                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        responseObj = {
                            status: "OK",
                            message: null,
                            data: {}
                        };

                        if (apiObjKey == 'get_this_pair') {
                            responseObj.data = pairRespObjWithoutProcess;
                            return $q.when(responseObj);
                        } else if (apiObjKey == 'update_pair') {
                            if (!hasErrors) {
                                responseObj.message = "Pair ID " + idOnUrl + " was successfully updated.";
                                responseObj.data = null;

                                return $q.when(responseObj);
                            } else if (hasErrors) {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                if (dataObj.mev_id == null) {
                                    dataObj.mev_id = "";
                                }
                                if (dataObj.field_operator_id == null) {
                                    dataObj.field_operator_id = "";
                                }
                                responseObj.message = "Field Operator ID " + dataObj.field_operator_id + " is already paired with Mev ID " + dataObj.mev_id;
                                responseObj.data = errorMissingArguments;

                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'delete_pair') {
                            if (!hasErrors) {
                                responseObj.message = "Pair ID " + idOnUrl + " was successfully destroyed.";
                                responseObj.data = idOnUrl;

                                return $q.when(responseObj);
                            } else if (hasErrors) {
                                hasErrors = false;
                                responseObj.status = "UNKNOWN_ERROR";
                                responseObj.message = "Pair ID " + idOnUrl + " not found.";
                                responseObj.data = null;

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
            module('pair');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_pairService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _$rootScope_) {
            service = _pairService_;
            sessionSvc = _sessionService_;
            cmnSvc = _commonService_;
            httpSvc = _httpRequestService_;
            $q = _$q_;
            $rootScope = _$rootScope_;
        }));

        /* ======================================== Specs  ==================================================== */
        describe('getPairByIdSvc', function () {
            it('expects to be defined', function () {
                expect(service.getPairByIdSvc).toBeDefined();
            });

            it('expect to call http with get_this_pair', function () {
                var actualResponse, pairId = 1;
                service.getPairByIdSvc(pairId).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('get_this_pair', undefined, undefined, true, pairId);
            });

            it('expect to retrieve pair details by id', function (done) {
                var actualResponse, pairId = 10000;
                var expectedResponse = {
                    "status": "OK",
                    "message": null,
                    "data": {
                        "id": 1,
                        "status": 0,
                        "mev": {
                            "id": 3,
                            "name": "vehicle 100"
                        },
                        "field_operator": {
                            "id": 1,
                            "name": "FO 1"
                        },
                        "eht": {
                            "id": 1,
                            "name": "EHT 1"
                        },
                        "notes": [{
                            "id": 94,
                            "message": "Pair working hour 10am-2pm"
                        }],
                        "start_date": 1480595507,
                        "end_date": 1480595507,
                        created_at: 1480595507
                    }
                };
                service.getPairByIdSvc(pairId).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
                done();
            });

            it('expect to update pair object in service', function (done) {
                var actualResponse, pairId = 1;
                var expectedResponse = {
                    "status": "OK",
                    "message": null,
                    "data": {
                        "id": 1,
                        "status": 0,
                        "mev": {
                            "id": 3,
                            "name": "vehicle 100"
                        },
                        "field_operator": {
                            "id": 1,
                            "name": "FO 1"
                        },
                        "eht": {
                            "id": 1,
                            "name": "EHT 1"
                        },
                        "notes": [{
                            "id": 94,
                            "message": "Pair working hour 10am-2pm"
                        }],
                        "start_date": 1480595507,
                        "end_date": 1480595507,
                        created_at: 1480595507
                    }
                };
                withOutProcess = true;
                service.getPairByIdSvc(pairId).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
                expect(service.pair[1].mev.id).toEqual(expectedResponse.data.mev.id);
                expect(service.pair[1].mev.name).toEqual(expectedResponse.data.mev.name);
                expect(service.pair[1].fieldOperator.id).toEqual(expectedResponse.data.field_operator.id);
                expect(service.pair[1].fieldOperator.name).toEqual(expectedResponse.data.field_operator.name);
                expect(service.pair[1].eht.id).toEqual(expectedResponse.data.eht.id);
                expect(service.pair[1].eht.name).toEqual(expectedResponse.data.eht.name);
                expect(service.pair[1].notes.notesList[0].id).toEqual(expectedResponse.data.notes[0].id);
                expect(service.pair[1].notes.notesList[0].message).toEqual(expectedResponse.data.notes[0].message);
                expect(service.pair[1].notes.notesList.length).toEqual(expectedResponse.data.notes.length);
                expect(service.pair[1].statusString).toEqual('ASSETS.MISC.UNAVAILABLE_STATUS');
                expect(service.pair[1].startDate).toEqual(expectedResponse.data.start_date * 1000);
                expect(service.pair[1].endDate).toEqual(expectedResponse.data.end_date * 1000);
                done();
            });
        });

        describe('deletePairSvc', function () {

            it('expect to be defined', function () {
                expect(service.deletePairSvc).toBeDefined();
            });

            it('expect to call http with delete_pair', function () {
                var actualResponse, pairId = 1;

                service.deletePairSvc(pairId).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('delete_pair', undefined, undefined, true, pairId);
            });

            it('expect to delete pair', function () {
                var actualResponse, pairId = 1,
                    expectedResponse;

                service.deletePairSvc(pairId).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Pair ID 1 was successfully destroyed.",
                    "data": pairId
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect deletion to fail when pair id is invalid', function () {
                hasErrors = true;
                var actualResponse, pairId = 100,
                    expectedResponse, errorResponse;

                service.deletePairSvc(pairId).then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    "status": "UNKNOWN_ERROR",
                    "message": "Pair ID 100 not found.",
                    "data": null
                };

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
        });

        describe('updatePairSvc', function () {
            beforeEach(function () {
                pairObj = {
                    "mev_id": 4,
                    "field_operator_id": 2,
                    "status": 0,
                    "start_date": "1480595507",
                    "end_date": "1480896607",
                    "notes": [
                        {
                            "id": 80,
                            "message": "Pair working hour 10am-3pm"
                        },
                        {
                            "message": "Pair off time on monday"
                        }
                    ]
                };
            });

            it('expect to be defined', function () {
                expect(service.updatePairSvc).toBeDefined();
            });

            it('expect to call http with update_pair', function () {
                var actualResponse, pairId = 1;

                service.updatePairSvc(pairObj, pairId).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('update_pair', undefined, pairObj, true, pairId);
            });

            it('expect to update pair', function () {
                var actualResponse, pairId = 1,
                    expectedResponse;

                service.updatePairSvc(pairObj, pairId).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Pair ID 1 was successfully updated.",
                    "data": null
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to update pair when status is null', function () {
                var actualResponse, pairId = 1,
                    expectedResponse;
                pairObj.status = null;

                service.updatePairSvc(pairObj, pairId).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Pair ID 1 was successfully updated.",
                    "data": null
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            describe('when mev_id not present', function () {
                it('expect update pair svc to fail ', function () {
                    var actualResponse, pairId = 1,
                        expectedResponse;
                    pairObj.mev_id = null;
                    hasErrors = true;

                    errorMissingArguments = [];
                    errorMissingArguments.push("Pair ids [1]");
                    errorMissingArguments.push("Mev can't be blank");

                    service.updatePairSvc(pairObj, pairId).then(function (data) {
                        actualResponse = data;
                    }, function (response) {
                        errorResponse = response;
                    });
                    //          TODO:: Response text is incorrect. Update it when BE is done.BE Redmine# http://project.quantuminventions.com/issues/44524
                    expectedResponse = {
                        "status": "INVALID_REQUEST",
                        "message": "Field Operator ID 2 is already paired with Mev ID ",
                        "data": ["Pair ids [1]", "Mev can't be blank"]
                    };

                    $rootScope.$digest();
                    expect(errorResponse).toEqual(expectedResponse);
                });
            });

            describe('when field_operator_id not present', function () {
                it('expect update pair svc to fail ', function () {
                    var actualResponse, pairId = 1,
                        expectedResponse;
                    pairObj.field_operator_id = null;

                    hasErrors = true;

                    errorMissingArguments = [];
                    errorMissingArguments.push("Pair ids [1]");
                    errorMissingArguments.push("Field operator can't be blank");

                    service.updatePairSvc(pairObj, pairId).then(function (data) {
                        actualResponse = data;
                    }, function (response) {
                        errorResponse = response;
                    });
                    //          TODO:: Response text is incorrect. Update it when BE is done.BE Redmine# http://project.quantuminventions.com/issues/44524
                    expectedResponse = {
                        "status": "INVALID_REQUEST",
                        "message": "Field Operator ID  is already paired with Mev ID 4",
                        "data": ["Pair ids [1]", "Field operator can't be blank"]
                    };

                    $rootScope.$digest();
                    expect(errorResponse).toEqual(expectedResponse);
                });
            });

            describe('when start and end dates not present', function () {
                it('expect update pair svc to fail ', function () {
                    var actualResponse, pairId = 1,
                        expectedResponse;
                    pairObj.start_date = null;
                    pairObj.end_date = null;

                    hasErrors = true;

                    errorMissingArguments = [];
                    errorMissingArguments.push("Start date can't be blank");
                    errorMissingArguments.push("End date can't be blank");

                    service.updatePairSvc(pairObj, pairId).then(function (data) {
                        actualResponse = data;
                    }, function (response) {
                        errorResponse = response;
                    });
                    //          TODO:: Response text is incorrect. Update it when BE is done.BE Redmine# http://project.quantuminventions.com/issues/44524
                    expectedResponse = {
                        "status": "INVALID_REQUEST",
                        "message": "Field Operator ID 2 is already paired with Mev ID 4",
                        "data": ["Start date can't be blank", "End date can't be blank"]
                    };

                    $rootScope.$digest();
                    expect(errorResponse).toEqual(expectedResponse);
                });
            });
        });
    });
})();
