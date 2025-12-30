'use strict';
(function () {
    describe('jobsDetailController', function () {

        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var vm, sessionSvc, cmnSvc, $q, $rootScope, evntSvc, rootSvc, svc, scope, configHelper, $stateParams, $controller, $injector, $timeout;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj = {},
            hasErrors = false,
            formDirectiveObj, jobs, jobResp;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {
            module(function ($provide) {

                $provide.service('configHelper', function () {
                    var statusCode = {
                        unassigned: 10000,
                        assigned: 10001,
                        pending: 10003,
                        driving: 10004,
                        arrived: 10005,
                        started: 10006,
                        completed: 10007,
                        missed: 10008,
                        cancelled: 10009
                    };

                    return {
                        statusCode: statusCode
                    }
                });

                $provide.service('sessionService', function() {

                    var stateObj = {
                        leftMenuItems: [],
                        leftSideMenuStates: {},
                        toOpenTab: {}
                    };
                    
                    var permissionObj = {
                        permissions: {
                            
                        }
                    };
                    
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
                        isUserLoggedIn: isUserLoggedIn,
                        userData: permissionObj
                    };
                });
                
                $provide.service('rootService', function () {

                    var goToPage = jasmine.createSpy('goToPage');

                    return {
                        goToPage: goToPage,
                        isStaticResourcesLoaded: true
                    };

                });

                $provide.service('eventsService', function () {
                    var event_stateModified = jasmine.createSpy('event_stateModified').and.callThrough();
                    var on_pageContentChange = jasmine.createSpy('on_pageContentChange').and.callThrough();

                    return {
                        event_stateModified: event_stateModified,
                        on_pageContentChange: on_pageContentChange
                    }
                });


                $provide.service('jobsService', function () {
                    jobResp = [{
                        "jobId": 10000,
                        "name": "Job 5",
                        "code": 1,
                        "location": {
                            id: 10000,
                            name: "Hydrabad"
                        },
                        "jobType": {
                            id: 1,
                            name: "Regular"
                        },
                        "priority": {
                            id: 1,
                            name: "High"
                        },
                        "restriction": "1",
                        "enforcement_date": "2017-08-02",
                        "enforcementStartTime": "14:00",
                        "enforcementEndTime": "20:00",
                        "enforcementStartTime1": "14:00",
                        "enforcementEndTime1": "22:00",
                        "enforcementStartTime2": "13:00",
                        "enforcementEndTime2": "20:00",
                        "duration": 50,
                        "jobStatus": {
                            id: 10000,
                            name: 'Unassigned'
                        },
                        "sequence": 1,
                        "scheduledDateTime": 1493795703,
                        "realEnforcementStartTime": null,
                        "realEnforcementEndTime": null,
                        "remark": "Dummy Remark",
                        "pair": null
                    }];

                    jobs = jobResp[0];

                    var jobUpdatedSuccessResp = {
                        "status": "OK",
                        "message": "Job status of ID 10000 was successfully updated.",
                        "data": null
                    };

                    var disableUpdateJobStatusIdList = [10004, 10005, 10006, 10007, 10008, 10009];

                    var getJobByIdSvc = jasmine.createSpy('getJobByIdSvc').and.callFake(function () {
                        if (!hasErrors) {
                            return $q.when(jobResp);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });

                    var updateJobStatusSvc = jasmine.createSpy('updateJobStatusSvc').and.callFake(function () {
                        if (!hasErrors) {
                            return $q.when(jobUpdatedSuccessResp);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Field Operator ID 2 is already paired with Mev ID 4";
                            return $q.reject(responseObj);
                        }
                    });

                    return {
                        jobs: jobs,
                        getJobByIdSvc: getJobByIdSvc,
                        updateJobStatusSvc: updateJobStatusSvc,
                        disableUpdateJobStatusIdList: disableUpdateJobStatusIdList
                    };
                });

                $provide.service('commonService', function () {
                    var loadingMode = jasmine.createSpy('loadingMode').and.callThrough();

                    var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                        if (obj == null || obj == undefined)
                            return false;
                        else
                            return true;
                    });

                    var openModal = jasmine.createSpy('openModal').and.callFake(function (modalName, modalObj, dataObj) {
                        return {
                            deactivate: function () {},
                            destroy: function () {}
                        };
                    });
                    
                    var processErrorAndShowModal = jasmine.createSpy('processErrorAndShowModal').and.callFake(function (err) {
                        openModal();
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
                        loadingMode: loadingMode,
                        isObjPresent: isObjPresent,
                        openModal: openModal,
                        processErrorAndShowModal: processErrorAndShowModal,
                        getEpochTimeInMs: getEpochTimeInMs
                    };
                });
            });
            module('jobs');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_$injector_) {
            $injector = _$injector_;
        }));

        /* ======================================== Specs  ==================================================== */
        describe('jobsDetailController', function () {
            describe('when service variable does not have a job', function () {
                beforeEach(function (done) {
                    var _$stateParams_ = {
                        dataId: 10000
                    };
                    sessionSvc = $injector.get('sessionService');
                    evntSvc = $injector.get('eventsService');
                    cmnSvc = $injector.get('commonService');
                    configHelper = $injector.get('configHelper');
                    rootSvc = $injector.get('rootService');
                    $q = $injector.get('$q');
                    $timeout = $injector.get('$timeout');
                    $rootScope = $injector.get('$rootScope');
                    $controller = $injector.get('$controller');
                    scope = $rootScope.$new();
                    svc = $injector.get('jobsService');

                    vm = $controller('jobsDetailController', {
                        $scope: scope,
                        $stateParams: _$stateParams_
                    });
                    jobs.realEnforcementStartTime = 1493795703;
                    jobs.realEnforcementEndTime = 1493995703;
                    svc.jobs[_$stateParams_.dataId] = jobs;
                    $rootScope.$digest();
                    done();
                });


                describe('initialization of controller', function () {
                    it('expect to populate controller object', function () {
                        expect(vm.jobDetails).toEqual(svc.jobs[10000]);
                    });

                    it('expect getJobByIdSvc to be called', function () {
                        expect(svc.getJobByIdSvc).toHaveBeenCalledWith(10000);
                    });

                    it('expect event_stateModified to be fired', function () {
                        expect(evntSvc.event_stateModified).toHaveBeenCalledWith(5, jasmine.any(Object));
                    });

                    it('expect to isRealEnforcementStarted to truthy', function () {
                        expect(vm.isRealEnforcementStarted).toBeTruthy();
                    });

                    it('expect to isRealEnforcementEnded to truthy', function () {
                        expect(vm.isRealEnforcementEnded).toBeTruthy();
                    });
                });

                describe('goToPage', function () {
                    it('expect to be defined', function () {
                        expect(vm.goToPage).toBeDefined();
                    });

                    var redirectionObj = [
                        {
                            pageName: 'mev_detail',
                            rootPage: 'root.mev_detail'
                        },
                        {
                            pageName: 'fieldOperator_detail',
                            rootPage: 'root.fieldOperator_detail'
                        },
                        {
                            pageName: 'eht_detail',
                            rootPage: 'root.eht_detail'
                        },
                        {
                            pageName: 'edit_job',
                            rootPage: 'root.edit_job'
                        }
                    ];

                    redirectionObj.forEach(function (attr) {
                        it('expect to redirect to ' + attr.pageName, function () {
                            vm.goToPage(attr.pageName, 10000);
                            expect(rootSvc.goToPage).toHaveBeenCalledWith(attr.rootPage, undefined, undefined, 10000, true);
                        });

                    });
                })

                describe('cancel job', function () {
                    beforeEach(function () {
                        vm.openCancelJobModal();
                        vm.jobDetails = jobResp[0];
                    });

                    it('expect to be defined', function () {
                        expect(vm.cancelJob).toBeDefined();
                    });

                    it('expect to call updateJobStatusSvc', function (done) {
                        var updateJobDataObj = {
                            "job_status_id": configHelper.statusCode.cancelled
                        };
                        vm.cancelJob(10000);
                        expect(svc.updateJobStatusSvc).toHaveBeenCalledWith(10000, updateJobDataObj);
                        done();
                    });

                    describe('when successful', function () {
                        it('expect to update job status name to update to "Cancelled" and success modal to show', function (done) {
                            var updateJobDataObj = {
                                "job_status_id": configHelper.statusCode.cancelled
                            };
                            vm.cancelJob(10000);
                            expect(cmnSvc.loadingMode).toHaveBeenCalledWith(true);
                            scope.$digest();
                            expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                            expect(vm.jobDetails.jobStatus.name).toEqual('Cancelled');
                            expect(cmnSvc.openModal).toHaveBeenCalledWith('success', undefined, jasmine.any(Object));
                            done();
                        });
                    });

                    describe('when unsuccessful', function () {
                        it('expect to show error modal', function (done) {
                            var updateJobDataObj = {
                                "job_status_id": configHelper.statusCode.cancelled
                            };
                            hasErrors = true;
                            vm.cancelJob(10000);
                            scope.$digest();
                            expect(cmnSvc.processErrorAndShowModal).toHaveBeenCalledWith(jasmine.any(Object));
                            done();
                        });
                    });
                });

                describe('openCancelJobModal', function () {

                    it('expect to be defined', function () {
                        expect(vm.openCancelJobModal).toBeDefined();
                    });

                    it('expect to open confirmation modal', function () {
                        vm.openCancelJobModal();
                        scope.$digest();
                        expect(cmnSvc.openModal).toHaveBeenCalledWith('confirmation', jasmine.any(Object));
                    });
                });

                describe('openAssignJobModal', function () {
                    it('expect to be defined', function () {
                        expect(vm.openAssignJobModal).toBeDefined();
                    });

                    it('expect to open assign job modal', function () {
                        vm.openAssignJobModal();
                        scope.$digest();
                        expect($('.assign-job-modal')).toBeTruthy();
                    });
                });
            });

            describe('when service variable already have a job', function () {
                beforeEach(function (done) {
                    var _$stateParams_ = {
                        dataId: 10000
                    };
                    evntSvc = $injector.get('eventsService');
                    cmnSvc = $injector.get('commonService');
                    configHelper = $injector.get('configHelper');
                    rootSvc = $injector.get('rootService');
                    $q = $injector.get('$q');
                    $timeout = $injector.get('$timeout');
                    $rootScope = $injector.get('$rootScope');
                    $controller = $injector.get('$controller');
                    scope = $rootScope.$new();
                    svc = $injector.get('jobsService');
                    svc.jobs[_$stateParams_.dataId] = jobs;

                    vm = $controller('jobsDetailController', {
                        $scope: scope,
                        $stateParams: _$stateParams_
                    });
                    $rootScope.$digest();
                    done();
                });

                it('expect getJobByIdSvc not to be called', function () {
                    expect(svc.getJobByIdSvc).not.toHaveBeenCalledWith(10000);
                });

                it('expect event_stateModified to be fired', function () {
                    expect(evntSvc.event_stateModified).toHaveBeenCalledWith(5, jasmine.any(Object));
                });

                it('expect to isRealEnforcementStarted to falsy', function () {
                    expect(vm.isRealEnforcementStarted).toBeFalsy();
                });

                it('expect to isRealEnforcementEnded to falsy', function () {
                    expect(vm.isRealEnforcementEnded).toBeFalsy();
                });
            });

            describe('when error occures during job details fetch', function () {
                beforeEach(function (done) {
                    hasErrors = true;
                    var _$stateParams_ = {
                        dataId: 10000
                    };
                    evntSvc = $injector.get('eventsService');
                    cmnSvc = $injector.get('commonService');
                    configHelper = $injector.get('configHelper');
                    rootSvc = $injector.get('rootService');
                    $q = $injector.get('$q');
                    $timeout = $injector.get('$timeout');
                    $rootScope = $injector.get('$rootScope');
                    $controller = $injector.get('$controller');
                    scope = $rootScope.$new();
                    svc = $injector.get('jobsService');

                    vm = $controller('jobsDetailController', {
                        $scope: scope,
                        $stateParams: _$stateParams_
                    });
                    $rootScope.$digest();
                    done();
                });

                it('expect getJobByIdSvc to be called', function () {
                    expect(svc.getJobByIdSvc).toHaveBeenCalledWith(10000);
                });

                it('expect event_stateModified not to be fired', function () {
                    expect(evntSvc.event_stateModified).not.toHaveBeenCalledWith(5, jasmine.any(Object));
                });

                it('expect to show error modal', function () {
                    expect(cmnSvc.openModal).toHaveBeenCalledWith('error', undefined, jasmine.any(Object));
                });
            });

            describe('when job is assigned already', function () {
                beforeEach(function (done) {

                    var _$stateParams_ = {
                        dataId: 10000
                    };
                    evntSvc = $injector.get('eventsService');
                    cmnSvc = $injector.get('commonService');
                    configHelper = $injector.get('configHelper');
                    rootSvc = $injector.get('rootService');
                    $q = $injector.get('$q');
                    $timeout = $injector.get('$timeout');
                    $rootScope = $injector.get('$rootScope');
                    $controller = $injector.get('$controller');
                    scope = $rootScope.$new();
                    svc = $injector.get('jobsService');
                    jobResp[0].jobStatus = {
                        id: 10001,
                        name: 'Assigned'
                    };
                    jobResp[0].mev = {
                        id: 10000,
                        name: 'Mev01'
                    };
                    jobResp[0].fieldOperator = {
                        id: 10000,
                        name: 'FO01'
                    };
                    svc.jobs[_$stateParams_.dataId] = jobs;

                    vm = $controller('jobsDetailController', {
                        $scope: scope,
                        $stateParams: _$stateParams_
                    });
                    $rootScope.$digest();
                    done();
                });

                it('expect isAssigned value to be false', function () {
                    expect(vm.jobDetails.isAssignAllowed).toEqual(false);
                });

                it('expect isCancelAllowed value to be true', function () {
                    expect(vm.jobDetails.isCancelAllowed).toEqual(true);
                });

                it('expect isDone value to be false', function () {
                    expect(vm.jobDetails.isDone).toEqual(false);
                });

                it('expect isEditAllowed  value to be true', function () {
                    expect(vm.jobDetails.isEditAllowed).toEqual(true);
                });

                describe('openUnAssignJobModal', function () {
                    beforeEach(function () {
                        vm.jobDetails = {};
                        vm.jobDetails = jobResp[0];
                    });

                    it('expect to be defined', function () {
                        expect(vm.openUnAssignJobModal).toBeDefined();
                    });

                    it('expect to open unassign job modal', function () {
                        vm.openUnAssignJobModal();
                        scope.$digest();
                        expect(cmnSvc.openModal).toHaveBeenCalledWith('confirmation', jasmine.any(Object));
                    });
                });
            });

            describe('when job is in progress', function () {
                beforeEach(function (done) {

                    var _$stateParams_ = {
                        dataId: 10000
                    };
                    evntSvc = $injector.get('eventsService');
                    cmnSvc = $injector.get('commonService');
                    configHelper = $injector.get('configHelper');
                    rootSvc = $injector.get('rootService');
                    $q = $injector.get('$q');
                    $timeout = $injector.get('$timeout');
                    $rootScope = $injector.get('$rootScope');
                    $controller = $injector.get('$controller');
                    scope = $rootScope.$new();
                    svc = $injector.get('jobsService');
                    jobResp[0].jobStatus = {
                        id: 10004,
                        name: 'Driving'
                    };
                    jobResp[0].mev = {
                        id: 10000,
                        name: 'Mev01'
                    };
                    jobResp[0].fieldOperator = {
                        id: 10000,
                        name: 'FO01'
                    };
                    svc.jobs[_$stateParams_.dataId] = jobs;

                    vm = $controller('jobsDetailController', {
                        $scope: scope,
                        $stateParams: _$stateParams_
                    });
                    $rootScope.$digest();
                    done();
                });

                it('expect isAssigned value to be false', function () {
                    expect(vm.jobDetails.isAssignAllowed).toEqual(false);
                });

                it('expect isCancelAllowed value to be true', function () {
                    expect(vm.jobDetails.isCancelAllowed).toEqual(true);
                });

                it('expect isDone value to be false', function () {
                    expect(vm.jobDetails.isDone).toEqual(false);
                });

                it('expect isEditAllowed  value to be false', function () {
                    expect(vm.jobDetails.isEditAllowed).toEqual(false);
                });
            });

            describe('when job is completed', function () {
                beforeEach(function (done) {

                    var _$stateParams_ = {
                        dataId: 10000
                    };
                    evntSvc = $injector.get('eventsService');
                    cmnSvc = $injector.get('commonService');
                    configHelper = $injector.get('configHelper');
                    rootSvc = $injector.get('rootService');
                    $q = $injector.get('$q');
                    $timeout = $injector.get('$timeout');
                    $rootScope = $injector.get('$rootScope');
                    $controller = $injector.get('$controller');
                    scope = $rootScope.$new();
                    svc = $injector.get('jobsService');
                    jobResp[0].jobStatus = {
                        id: 10007,
                        name: 'Completed'
                    };
                    jobResp[0].mev = {
                        id: 10000,
                        name: 'Mev01'
                    };
                    jobResp[0].fieldOperator = {
                        id: 10000,
                        name: 'FO01'
                    };
                    svc.jobs[_$stateParams_.dataId] = jobs;

                    vm = $controller('jobsDetailController', {
                        $scope: scope,
                        $stateParams: _$stateParams_
                    });
                    $rootScope.$digest();
                    done();
                });

                it('expect isAssigned value to be true', function () {
                    expect(vm.jobDetails.isAssignAllowed).toEqual(true);
                });

                it('expect isCancelAllowed value to be true', function () {
                    expect(vm.jobDetails.isCancelAllowed).toEqual(true);
                });

                it('expect isDone value to be true', function () {
                    expect(vm.jobDetails.isDone).toEqual(true);
                });

                it('expect isEditAllowed  value to be false', function () {
                    expect(vm.jobDetails.isEditAllowed).toEqual(false);
                });
            });

            describe('when job status list is not available', function () {
                beforeEach(function (done) {

                    var _$stateParams_ = {
                        dataId: 10000
                    };
                    evntSvc = $injector.get('eventsService');
                    cmnSvc = $injector.get('commonService');
                    configHelper = $injector.get('configHelper');
                    rootSvc = $injector.get('rootService');
                    $q = $injector.get('$q');
                    $timeout = $injector.get('$timeout');
                    $rootScope = $injector.get('$rootScope');
                    $controller = $injector.get('$controller');
                    scope = $rootScope.$new();
                    svc = $injector.get('jobsService');

                    rootSvc.isStaticResourcesLoaded = false;
                    jobResp[0].jobStatus = {
                        id: 10007,
                        name: 'Completed'
                    };
                    jobResp[0].mev = {
                        id: 10000,
                        name: 'Mev01'
                    };
                    jobResp[0].fieldOperator = {
                        id: 10000,
                        name: 'FO01'
                    };
                    svc.jobs[_$stateParams_.dataId] = jobs;

                    vm = $controller('jobsDetailController', {
                        $scope: scope,
                        $stateParams: _$stateParams_
                    });
                    $rootScope.$digest();
                    done();
                });

                it('expect isAssigned value to be true', function () {
                    expect(vm.jobDetails.isAssignAllowed).toEqual(true);
                });

                it('expect isCancelAllowed value to be true', function () {
                    expect(vm.jobDetails.isCancelAllowed).toEqual(true);
                });

                it('expect isDone value to be false', function () {
                    expect(vm.jobDetails.isDone).toEqual(false);
                });

                it('expect isEditAllowed  value to be true', function () {
                    expect(vm.jobDetails.isEditAllowed).toEqual(true);
                });
            });
        });

    });
})();
