'use strict';
(function () {
    describe('jobsService', function () {
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var service, sessionSvc, cmnSvc, httpSvc, $q, $rootScope, $scope;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj, errorResponse, hasErrors = false,
            errorMissingArguments = [],
            isProcessed = false,
            prioritiesList, jobTypeList,
            updateJobDataObj, jobObj;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {
            prioritiesList = [{
                id: 10000,
                name: "High"
                }, {
                id: 10001,
                name: "Medium"
                }, {
                id: 10002,
                name: "Low"
            }];

            jobTypeList = [{
                id: 10000,
                name: "Regular"
                }, {
                id: 10001,
                name: "Planned"
                }, {
                id: 10002,
                name: "Ad Hoc"
                }, {
                id: 10003,
                name: "Urgent"
            }];

            jobObj = {
                id: 10000,
                name: "test job 1",
                code: "JOB-001",
                location: {
                    id: 10026,
                    name: "Hydrabad 1"
                },
                job_type: {
                    id: 1,
                    name: "Regular"
                },
                job_priority: {
                    id: 1,
                    name: "High"
                },
                job_status: {
                    id: 1,
                    name: 'Unassigned'
                },
                pair: {
                    id: 1,
                    status: 1,
                    mev: {
                        id: 1,
                        name: "Test Mev"
                    },
                    field_operator: {
                        id: 1,
                        name: "Test FO"
                    },
                    eht: {
                        id: 1,
                        name: "EHT 1"
                    }
                },
                enforcement_date: "2017-02-06",
                active_time_start1: "14:00",
                active_time_end1: "20:00",
                active_time_start2: "14:00",
                active_time_end2: "22:00",
                active_time_start3: "13:00",
                active_time_end3: "20:00",
                duration: 300,
                remark: null,
                company: {
                    "id": 10000,
                    "name": "Quantum Inventions Development Center"
                },
                created_at: 1494314490,
                updated_at: 1494314490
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
                        if (obj === null || obj === undefined)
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

                    var getUserFriendlyDateFormat = jasmine.createSpy('getUserFriendlyDateFormat').and.callFake(function (date) {
                        return date;
                    });

                    return {
                        $q: q,
                        isObjPresent: isObjPresent,
                        getEpochTimeInMs: getEpochTimeInMs,
                        getUserFriendlyDateFormat: getUserFriendlyDateFormat
                    }
                });

                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        responseObj = {
                            status: "OK",
                            message: null,
                            data: {}
                        };

                        if (apiObjKey == 'get_job_priorities') {
                            if (!hasErrors) {
                                responseObj.data = prioritiesList;
                                return $q.when(responseObj);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'get_job_types') {
                            if (!hasErrors) {
                                responseObj.data = jobTypeList;
                                return $q.when(responseObj);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'create_new_job') {
                            if (!hasErrors) {
                                responseObj.status = "OK";
                                responseObj.message = "Job was successfully created.";
                                responseObj.data = {
                                    id: 10000
                                };
                                return $q.when(responseObj);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'update_job') {
                            if (!hasErrors) {
                                responseObj.message = "Job ID 10000 was successfully Updated";
                                responseObj.data = {
                                    id: 10000
                                };
                                return $q.when(responseObj);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'get_this_job') {
                            if (!hasErrors) {
                                responseObj.data = jobObj;
                                return $q.when(responseObj);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'update_job_status') {
                            if (!hasErrors) {
                                responseObj.message = "Job status of ID " + idOnUrl + " was successfully updated.";
                                responseObj.data = null;
                                return $q.when(responseObj);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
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
            module('jobs');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_jobsService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _$rootScope_) {
            service = _jobsService_;
            sessionSvc = _sessionService_;
            cmnSvc = _commonService_;
            httpSvc = _httpRequestService_;
            $q = _$q_;
            $rootScope = _$rootScope_;
            $scope = $rootScope.$new();
        }));

        /* ======================================== Specs  ==================================================== */

        describe('updateJobStatusSvc', function () {
            beforeEach(function () {
                var updateJobDataObj = {
                    "job_status_id": 10009
                };
            });

            it('expect to be defined', function () {
                expect(service.updateJobStatusSvc).toBeDefined();
            });

            it('expect to call http with update_job_status', function () {
                var actualResponse, jobId = 10000;

                service.updateJobStatusSvc(jobId, updateJobDataObj).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('update_job_status', undefined, updateJobDataObj, true, jobId);
            });

            it('expect to update job status', function () {
                var actualResponse, jobId = 10000,
                    expectedResponse;

                service.updateJobStatusSvc(jobId, updateJobDataObj).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Job status of ID " + jobId + " was successfully updated.",
                    "data": null
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to fail job status if error occures', function () {
                var actualResponse, expectedResponse, errorResponse;
                hasErrors = true;
                service.updateJobStatusSvc().then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    status: "INVALID_REQUEST",
                    message: "Validation error occurred",
                    data: {}
                };

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
        });


        describe('getJobPrioritiesSvc', function () {
            it('expect to be defined', function () {
                expect(service.getJobPrioritiesSvc).toBeDefined();
            });

            it('expect to be called with get_priorities', function () {
                var actualResponse;
                service.getJobPrioritiesSvc().then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('get_job_priorities', undefined, undefined, true);
            });

            it('expect to fetch priorities list and populate service variable', function () {
                var actualResponse;
                expect(service.priorities.length).toEqual(0);
                service.getJobPrioritiesSvc().then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(service.priorities.length).toEqual(3);
                expect(service.priorities[0].id).toEqual(10000);
                expect(service.priorities[0].name).toEqual("High");
                expect(service.priorities[1].id).toEqual(10001);
                expect(service.priorities[1].name).toEqual("Medium");
                expect(service.priorities[2].id).toEqual(10002);
                expect(service.priorities[2].name).toEqual("Low");
            });

            it('expect reject response if any error occured', function () {
                var actualResponse, errorResponse, expectedResponse;
                hasErrors = true;
                service.getJobPrioritiesSvc().then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    status: "INVALID_REQUEST",
                    message: "Validation error occurred",
                    data: {}
                };

                $scope.$digest();
                expect(expectedResponse).toEqual(errorResponse);
            });
        });

        describe('getJobTypeSvc', function () {
            it('expect to be defined', function () {
                expect(service.getJobTypeSvc).toBeDefined();
            });

            it('expect to be called with get_job_types', function () {
                var actualResponse;
                service.getJobTypeSvc().then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('get_job_types', undefined, undefined, true);
            });

            it('expect to fetch job type list and populate service variable', function () {
                var actualResponse;
                expect(service.jobType.length).toEqual(0);
                service.getJobTypeSvc().then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(service.jobType.length).toEqual(4);
                expect(service.jobType[0].id).toEqual(10000);
                expect(service.jobType[0].name).toEqual("Regular");
                expect(service.jobType[1].id).toEqual(10001);
                expect(service.jobType[1].name).toEqual("Planned");
                expect(service.jobType[2].id).toEqual(10002);
                expect(service.jobType[2].name).toEqual("Ad Hoc");
                expect(service.jobType[3].id).toEqual(10003);
                expect(service.jobType[3].name).toEqual("Urgent");
            });

            it('expect reject response if any error occured', function () {
                var actualResponse, errorResponse, expectedResponse;
                hasErrors = true;
                service.getJobTypeSvc().then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    status: "INVALID_REQUEST",
                    message: "Validation error occurred",
                    data: {}
                };

                $scope.$digest();
                expect(expectedResponse).toEqual(errorResponse);
            });
        });

        describe('createNewJobSvc', function () {
            var jobObj;
            beforeEach(function () {
                jobObj = {
                    data: {
                        name: "A New Job",
                        code: "AA001",
                        location_id: 10042,
                        zone_id: 10123,
                        job_priority_id: 10001,
                        enforcement_date: "2017-05-11",
                        active_time_start1: "10:00",
                        active_time_end1: "17:00",
                        duration: 120
                    }
                };
            });
            it('expect to be defined', function () {
                expect(service.createNewJobSvc).toBeDefined();
            });

            it('expect to be called with get_job_types', function () {
                var actualResponse;

                service.createNewJobSvc(jobObj).then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('create_new_job', undefined, jobObj, true);
            });

            it('expect to create a new job', function () {
                var actualResponse, expectedResponse;

                service.createNewJobSvc(jobObj).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    status: "OK",
                    message: "Job was successfully created.",
                    data: {
                        id: 10000
                    }
                };

                $scope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to create a new job with multiple enforcement time slots', function () {
                var actualResponse, expectedResponse;
                jobObj.active_time_start2 = "8:0";
                jobObj.active_time_end2 = "11:0";
                jobObj.active_time_start3 = "11:0";
                jobObj.active_time_end3 = "15:0";

                service.createNewJobSvc(jobObj).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    status: "OK",
                    message: "Job was successfully created.",
                    data: {
                        id: 10000
                    }
                };

                $scope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to create a new job if zone detail is not provided', function () {
                var actualResponse, expectedResponse;
                jobObj.zone_id = null;

                service.createNewJobSvc(jobObj).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    status: "OK",
                    message: "Job was successfully created.",
                    data: {
                        id: 10000
                    }
                };

                $scope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to fail job create when required attributes are not present', function () {
                var actualResponse, expectedResponse, errorResponse;
                jobObj.zone_id = null;
                hasErrors = true;

                jobObj.location_id = null;
                jobObj.enforcement_date = null;
                jobObj.job_priority_id = null;
                jobObj.duration = null;

                service.createNewJobSvc(jobObj).then(function (data) {
                    actualResponse = data;
                }, function (response) {
                    errorResponse = response;
                });

                expectedResponse = {
                    status: "INVALID_REQUEST",
                    message: "Validation error occurred",
                    data: {}
                };

                $scope.$digest();
                expect(expectedResponse).toEqual(errorResponse);
            });
        });

        describe('getJobByIdSvc', function () {
            it('expect to be defined', function () {
                expect(service.getJobByIdSvc).toBeDefined();
            });

            it('expect to be called with get_this_job', function () {
                var actualResponse, jobId = 10000;
                service.getJobByIdSvc(jobId).then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('get_this_job', undefined, undefined, true, jobId);
            });

            it('expect to get Job details by id', function () {
                var actualResponse, jobId = 10000;
                var expectedResponse = {
                    jobId: 10000,
                    name: "test job 1",
                    code: "JOB-001",
                    sequence: undefined,
                    notes: undefined,
                    realEnforcementEndTime: undefined,
                    realEnforcementStartTime: undefined,
                    zones: undefined,
                    location: {
                        id: 10026,
                        name: "Hydrabad 1"
                    },
                    jobType: {
                        id: 1,
                        name: "Regular"
                    },
                    jobStatus: {
                        id: 1,
                        name: "Unassigned"
                    },
                    priority: {
                        id: 1,
                        name: "High"
                    },
                    enforcementDate: "2017-02-06",
                    enforcementStartTime: "14:00",
                    enforcementEndTime: "20:00",
                    enforcementStartTime1: "14:00",
                    enforcementEndTime1: "22:00",
                    enforcementStartTime2: "13:00",
                    enforcementEndTime2: "20:00",
                    duration: 300,
                    scheduledDateTime: "--",
                    activeTimeStart1: "14:00",
                    activeTimeEnd1: "20:00",
                    activeTimeStart2: "14:00",
                    activeTimeEnd2: "22:00",
                    activeTimeStart3: "13:00",
                    activeTimeEnd3: "20:00",
                    remark: null,
                    actualDuration: undefined,
                    driverArrivedAt: '',
                    realDriveStart: '',
                    actualDuration: undefined,
                    driverArrivedAt: '',
                    realDriveStart: '',
                    zonesNameLabel: undefined,
                    mev: {
                        id: 1,
                        name: "Test Mev"
                    },
                    fieldOperator: {
                        id: 1,
                        name: "Test FO"
                    },
                    eht: {
                        id: 1,
                        name: "EHT 1"
                    },
                    lastUpdatedAtString: 1494314490,
                    updatedAt: 1494314490,
                    pair: {
                        id: 1,
                        status: 1,
                        mev: {
                            id: 1,
                            name: "Test Mev"
                        },
                        field_operator: {
                            id: 1,
                            name: "Test FO"
                        },
                        eht: {
                            id: 1,
                            name: "EHT 1"
                        }
                    },
                    notes: [  ],
                    alerts: []
                };

                service.getJobByIdSvc(jobId).then(function (data) {
                    actualResponse = data;
                });

                $scope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to get Job details with scheduled date time by id', function () {
                var actualResponse, jobId = 10000;
                var expectedResponse = {
                    "jobId": 10000,
                    "sequence": undefined,
                    "zones": undefined,
                    "zonesNameLabel": undefined,
                    "name": "test job 1",
                    "code": "JOB-001",
                    "location": {
                        "id": 10026,
                        "name": "Hydrabad 1"
                    },
                    "jobType": {
                        "id": 1,
                        "name": "Regular"
                    },
                    "jobStatus": {
                        "id": 1,
                        "name": "Unassigned"
                    },
                    "priority": {
                        "id": 1,
                        "name": "High"
                    },
                    "enforcementDate": "2017-02-06",
                    "enforcementStartTime": "14:00",
                    "enforcementEndTime": "20:00",
                    "enforcementStartTime1": "14:00",
                    "enforcementEndTime1": "22:00",
                    "enforcementStartTime2": "13:00",
                    "enforcementEndTime2": "20:00",
                    "realEnforcementStartTime": undefined,
                    "realEnforcementEndTime": undefined,
                    "duration": 300,
                    "scheduledDateTime": 1487153687000,
                    "activeTimeStart1": "14:00",
                    "activeTimeEnd1": "20:00",
                    "activeTimeStart2": "14:00",
                    "activeTimeEnd2": "22:00",
                    "activeTimeStart3": "13:00",
                    "activeTimeEnd3": "20:00",
                    actualDuration: undefined,
                    driverArrivedAt: '',
                    realDriveStart: '',
                    "remark": null,
                    "mev": "--",
                    "fieldOperator": "--",
                    "eht": "--",
                    "lastUpdatedAtString": 1494314490,
                    "updatedAt": 1494314490,
                    "pair": null,
                    "notes": [],
                    "alerts": []
                }

                jobObj = {
                    id: 10000,
                    name: "test job 1",
                    code: "JOB-001",
                    location: {
                        id: 10026,
                        name: "Hydrabad 1"
                    },
                    job_type: {
                        id: 1,
                        name: "Regular"
                    },
                    job_priority: {
                        id: 1,
                        name: "High"
                    },
                    job_status: {
                        id: 1,
                        name: 'Unassigned'
                    },
                    notes : [],
                    pair: null,
                    enforcement_date: "2017-02-06",
                    scheduled_date_time: 1487153687,
                    active_time_start1: "14:00",
                    active_time_end1: "20:00",
                    active_time_start2: "14:00",
                    active_time_end2: "22:00",
                    active_time_start3: "13:00",
                    active_time_end3: "20:00",
                    duration: 300,
                    actualDuration: undefined,
                    "zones": undefined,
                    zonesNameLabel: undefined,
                    driverArrivedAt: '',
                    realDriveStart: '',
                    remark: null,
                    company: {
                        "id": 10000,
                        "name": "Quantum Inventions Development Center"
                    },
                    created_at: 1494314490,
                    updated_at: 1494314490
                };

                service.getJobByIdSvc(jobId).then(function (data) {
                    actualResponse = data;
                });


                $scope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to get Job details by id and populate service variable', function () {
                var actualResponse, jobId = 10000;
                service.getJobByIdSvc(jobId).then(function (data) {
                    actualResponse = data;
                });

                $scope.$digest();
                expect(service.jobs[jobId].jobId).toEqual(jobObj.id);
                expect(service.jobs[jobId].code).toEqual(jobObj.code);
                expect(service.jobs[jobId].enforcementEndTime).toEqual(jobObj.active_time_end1);
                expect(service.jobs[jobId].enforcementEndTime1).toEqual(jobObj.active_time_end2);
                expect(service.jobs[jobId].enforcementEndTime2).toEqual(jobObj.active_time_end3);
                expect(service.jobs[jobId].enforcementStartTime).toEqual(jobObj.active_time_start1);
                expect(service.jobs[jobId].enforcementStartTime1).toEqual(jobObj.active_time_start2);
                expect(service.jobs[jobId].enforcementStartTime2).toEqual(jobObj.active_time_start3);
                expect(service.jobs[jobId].enforcementDate).toEqual(jobObj.enforcement_date);
                expect(service.jobs[jobId].location).toEqual(jobObj.location);
                expect(service.jobs[jobId].jobType).toEqual(jobObj.job_type);
                expect(service.jobs[jobId].jobStatus).toEqual(jobObj.job_status);
                expect(service.jobs[jobId].priority).toEqual(jobObj.job_priority);
            });

            it('expect reject response if any error occured', function () {
                var actualResponse, errorResponse, expectedResponse;
                hasErrors = true;
                service.getJobByIdSvc(10000).then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    status: "INVALID_REQUEST",
                    message: "Validation error occurred",
                    data: {}
                };

                $scope.$digest();
                expect(expectedResponse).toEqual(errorResponse);
            });
        });

        describe('updateJobSvc', function () {
            it('expect to be defined', function () {
                expect(service.updateJobSvc).toBeDefined();
            });

            it('expect to be called with update_job', function () {
                var actualResponse, jobId = 10000,
                    jobObj = {};
                service.updateJobSvc(jobObj, jobId).then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('update_job', undefined, jobObj, true, jobId);
            });

            it('expect to update an existing job', function () {
                var actualResponse, jobId = 10000;
                var jobObj = {
                    "data": {
                        "name": "test job 1",
                        "location_id": 10026,
                        "job_priority_id": 10002,
                        "enforcement_date": "2017-05-17",
                        "active_time_start1": "14:00",
                        "active_time_end1": "20:00",
                        "active_time_start2": "14:00",
                        "active_time_end2": "22:00",
                        "active_time_start3": "13:00",
                        "active_time_end3": "20:00",
                        "duration": 300
                    }
                };
                service.updateJobSvc(jobObj, jobId).then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('update_job', undefined, jobObj, true, jobId);
            });

            it('expect reject response if any error occured', function () {
                var actualResponse, errorResponse, expectedResponse;
                hasErrors = true;
                service.updateJobSvc(jasmine.any(Object), 1000).then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                expectedResponse = {
                    status: "INVALID_REQUEST",
                    message: "Validation error occurred",
                    data: {}
                };

                $scope.$digest();
                expect(expectedResponse).toEqual(errorResponse);
            });
        });
    });
})();
