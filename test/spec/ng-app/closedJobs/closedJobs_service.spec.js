'use strict';
(function () {
    describe('closedJobsService', function () {
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var service, sessionSvc, cmnSvc, httpSvc, $q, $configHelper, $rootScope, $scope;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj, errorResponse, hasErrors = false, jobList;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {
            jobList = [
                {
                    "id": 10000,
                    "name": "Job 1",
                    "code": 2215,
                    "enforcement_date": "2017-06-22",
                    "active_time_start1": "02:00",
                    "active_time_end1": "23:00",
                    "active_time_start2": null,
                    "active_time_end2": null,
                    "active_time_start3": null,
                    "active_time_end3": null,
                    "duration": 50,
                    "sequence": null,
                    "scheduled_date_time": 1500403500,
                    "assigned_locked": null,
                    "assigned_late": null,
                    "real_drive_start": null,
                    "real_enforcement_start": null,
                    "real_enforcement_end": null,
                    "remark": null,
                    "created_at": 1498106383,
                    "updated_at": 1498106383,
                    "location": {
                        "id": 10000,
                        "name": "SaltLake City"
                    },
                    "job_type": {
                        "id": 10001,
                        "name": "Planned"
                    },
                    "job_priority": {
                        "id": 10001,
                        "name": "Medium"
                    },
                    "restriction": null,
                    "job_status": {
                        "id": 8,
                        "name": "Completed"
                    },
                    "pair": {
                        "id": 10120,
                        "status": 1,
                        "mev": {
                            "id": 10020,
                            "name": "vehic24545"
                        },
                        "field_operator": {
                            "id": 10839,
                            "name": "Jeanelle Hackett"
                        },
                        "eht": {
                            "id": 10045,
                            "name": "Satyaki EHT10"
                        }
                    },
                    "zone": {
                        "id": 10119,
                        "name": "Car Park Zone",
                        "geometry": "POLYGON((11554526.943700382 153614.54028186516,11554679.817756953 147270.26693419553,11559113.165397491 148034.6372170473,11557660.861860074 154761.0957061428,11554526.943700382 153614.5402818651))",
                        "description": "Commuters park their cars here."
                    },
                    "tasks": []
	            }, 
                {
                    "id": 10001,
                    "name": "Enforcement Job #2",
                    "code": 1254,
                    "enforcement_date": "2017-06-19",
                    "active_time_start1": "09:22",
                    "active_time_end1": "10:00",
                    "active_time_start2": "15:00",
                    "active_time_end2": "16:00",
                    "active_time_start3": "17:00",
                    "active_time_end3": "18:00",
                    "duration": 90,
                    "sequence": null,
                    "scheduled_date_time": 1500402600,
                    "assigned_locked": null,
                    "assigned_late": null,
                    "real_drive_start": null,
                    "real_enforcement_start": null,
                    "real_enforcement_end": null,
                    "remark": "A review work",
                    "created_at": 1497846579,
                    "updated_at": 1497864967,
                    "location": {
                        "id": 10001,
                        "name": "SaltLake Karunamoyee"
                    },
                    "job_type": {
                        "id": 10001,
                        "name": "Planned"
                    },
                    "job_priority": {
                        "id": 10001,
                        "name": "Medium"
                    },
                    "restriction": null,
                    "job_status": {
                        "id": 8,
                        "name": "Completed"
                    },
                    "pair": null,
                    "zone": {
                        "id": 10180,
                        "name": "South Singapore",
                        "geometry": "POLYGON((11571687.056550402 153888.63868798153,11571553.291750904 153640.2183460547,11571333.535294583 153477.7896609487,11571199.770495085 153382.24337559222,11571486.409351155 153229.36931902188,11571677.501921868 153162.48691927234,11571954.5861494 153143.37766220106,11571964.140777936 153363.13411852095,11572050.132434757 153554.22668923388,11572078.796320364 153726.21000287554,11572021.468549151 153850.42017383894,11571868.59449258 153898.19331651716,11571687.056550402 153888.6386879815))",
                        "description": "Dummy Description"
                    },
                    "tasks": []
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
                        if (obj === null || obj === undefined)
                            return false;
                        else
                            return true;
                    });
                    
                    var minuteToHm = jasmine.createSpy('minuteToHm').and.callFake(function (numberOfMinute) {
                        numberOfMinute = Number(numberOfMinute);
                        var h = Math.floor(numberOfMinute / 60);
                        var m = Math.floor(numberOfMinute % 60);
                        return ('0' + h).slice(-2) + ":" + ('0' + m).slice(-2);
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
                        getEpochTimeInMs: getEpochTimeInMs,
                        minuteToHm: minuteToHm
                    }
                });

                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        responseObj = {
                            status: "OK",
                            message: null,
                        };

                        if (apiObjKey == 'get_jobs') {
                            if (!hasErrors) {
                                responseObj.data = jobList;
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
            module('closedJobs');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_closedJobsService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _configHelper_, _$rootScope_) {
            service = _closedJobsService_;
            sessionSvc = _sessionService_;
            cmnSvc = _commonService_;
            httpSvc = _httpRequestService_;
            $q = _$q_;
            $configHelper = _configHelper_;
            $rootScope = _$rootScope_;
            $scope = $rootScope.$new();
        }));

        /* ======================================== Specs  ==================================================== */
        describe('getClosedJobsSvc', function () {
            it('expect to be defined', function () {
                expect(service.getClosedJobsSvc).toBeDefined();
            });

            it('expect to call with get_jobs', function () {
                var actualResponse, getJobDataObj;
                getJobDataObj = {
                    "enforcement_date": undefined,
                    "job_id": 10000,
                    "scheduled_date_time": 1499844600,
                    "status": [$configHelper.statusCode.completed]
                };

                service.getClosedJobsSvc(getJobDataObj).then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('get_jobs', undefined, getJobDataObj, true);
            });
            //skipping this for time being
            xit('expect to return list of jobs as per status', function () {
                var actualResponse, expectedResponse, getJobDataObj;
                getJobDataObj = {
                    "enforcement_date": undefined,
                    "job_id": 10000,
                    "scheduled_date_time": 1499844600000,
                    "status": [$configHelper.statusCode.completed]
                };
                expectedResponse = [
                    {
                        date: "2017-06-22",
                        enforcementDateTime: "02:00 - 23:00  ",
                        jobId: 10000,
                        jobName: "Job 1",
                        jobType: 'Planned',
                        location: "SaltLake City",
                        pair: {
                            id: 10120,
                            eht: {
                                "id": 10045,
                                "name": "Satyaki EHT10"
                            },
                            field_operator: {
                                "id": 10839,
                                "name": "Jeanelle Hackett"
                            },
                            mev: {
                                "id": 10020,
                                "name": "vehic24545"
                            },
                            status: 1
                        },
                        pairLabel: "Jeanelle Hackett - vehic24545",
                        priorityLbl: "Medium",
                        scheduledTime: 1500403500000,
                        status: {
                            id: 8,
                            name: "Completed"
                        }
                    },
                    {
                        date: "2017-06-19",
                        enforcementDateTime: "09:22 - 10:00  / 15:00 - 16:00  / 17:00 - 18:00",
                        jobId: 10001,
                        jobName: "Enforcement Job #2",
                        jobType: 'Planned',
                        location: "SaltLake Karunamoyee",
                        pair: null,
                        pairLabel: "",
                        priorityLbl: "Medium",
                        scheduledTime: 1500402600000,
                        status: {
                            id: 8,
                            name: "Completed"
                        }
                    }
                ];

                service.getClosedJobsSvc(getJobDataObj).then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect reject response if any error occured', function () {
                var actualResponse, errorResponse, expectedResponse;
                hasErrors = true;

                service.getClosedJobsSvc().then(function (data) {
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
