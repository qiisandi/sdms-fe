'use strict';
(function () {
    describe('pairDetailController', function () {

        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var vm, sessionSvc, cmnSvc, $q, $rootScope, eventsService, pairService, scope, $stateParams, $controller, $injector, $timeout;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj = {},
            hasErrors = false,
            formDirectiveObj, pairResp;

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
                            pairs_update: true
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

                $provide.service('pairService', function ($q) {
                    var pair = {
                        "status": 1,
                        "mev": {
                            "id": 4,
                            "name": "vehicle 100"
                        },
                        "field_operator": {
                            "id": 2,
                            "name": "FO 1"
                        },
                        "eht": {
                            "id": 1,
                            "name": "EHT 1"
                        },
                        "created_at": 1484545502,
                        "start_date": 1480271400,
                        "end_date": 1511807400,
                        "notes": [
                            {
                                "id": 94,
                                "message": "Pair working hour 10am-2pm"
                            },
                            {
                                "id": 95,
                                "message": "Pair off time on sunday"
                            }
                        ],
                        "jobs": []
                    };
                    pairResp = {
                        "status": 1,
                        "mev": {
                            "id": 4,
                            "name": "vehicle 100"
                        },
                        "fieldOperator": {
                            "id": 2,
                            "name": "FO 1"
                        },
                        "eht": {
                            "id": 1,
                            "name": "EHT 1"
                        },
                        "createdAt": 1480995507000,
                        "startDate": 1480271400000,
                        "endDate": 1511807400000,
                        "notes": [
                            {
                                "id": 94,
                                "message": "Pair working hour 10am-2pm"
                            },
                            {
                                "id": 95,
                                "message": "Pair off time on sunday"
                            }
                        ],
                        "jobs": []
                    };

                    var pairUpdatedSuccessResp = {
                        "data": {
                            "mev_id": 4,
                            "field_operator_id": 2,
                            "status": 0,
                            "start_date": 1480271400,
                            "end_date": 1511807400,
                            "notes": [
                                {
                                    "id": 80,
                                    "message": "Pair working hour 10am-3pm"
                                },
                                {
                                    "id": 100,
                                    "message": "Pair off time on monday"
                                }
                            ]
                        }
                    };

                    var getPairByIdSvc = jasmine.createSpy('getPairByIdSvc').and.callFake(function () {
                        if (!hasErrors) {
                            responseObj.status = "OK";
                            responseObj.message = null;
                            responseObj.data = pairResp;
                            return $q.when(responseObj);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });

                    var updatePairSvc = jasmine.createSpy('updatePairSvc').and.callFake(function () {
                        if (!hasErrors) {
                            return $q.when(pairUpdatedSuccessResp);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Field Operator ID 2 is already paired with Mev ID 4";
                            return $q.reject(responseObj);
                        }
                    });
                    
                    var addNoteSvc = jasmine.createSpy('addNoteSvc').and.callFake(function (id) {
                        if (!hasErrors) {
                            return $q.when({
                                "status": "OK",
                                "message": "Note was successfully created.",
                                "data": {
                                    "id": id
                                }
                            });
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            return $q.reject(responseObj);
                        }
                    });
                    
                    var deleteNoteSvc = jasmine.createSpy('deleteNoteSvc').and.callFake(function (id) {
                        return $q.when({
                            "status": "OK",
                            "message": "Note ID "+ id +" was successfully destroyed.",
                            "data": id
                        });
                    });

                    return {
                        pair: pair,
                        getPairByIdSvc: getPairByIdSvc,
                        addNoteSvc: addNoteSvc,
                        deleteNoteSvc: deleteNoteSvc,
                        updatePairSvc: updatePairSvc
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
                        return;
                    });

                    var resizeMap = jasmine.createSpy('resizeMap').and.callFake(function () {
                        return;
                    });

                    var getUUID = jasmine.createSpy('getUUID').and.callThrough();

                    var getEpochTimeInMs = jasmine.createSpy('getEpochTimeInMs').and.callThrough();

                    var isPotrait = jasmine.createSpy('isPotrait').and.callFake(function (imgUri) {
                        return $q.when(true);
                    });

                    return {
                        isObjPresent: isObjPresent,
                        loadingMode: loadingMode,
                        openModal: openModal,
                        resizeMap: resizeMap,
                        getEpochTimeInMs: getEpochTimeInMs,
                        getUUID: getUUID,
                        isPotrait: isPotrait
                    };
                });

                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        var responseObj = {
                            status: "OK",
                            message: null,
                            data: {}
                        };

                        if (apiObjKey == 'get_this_pair') {
                            responseObj.data = pair;
                            return $q.when(responseObj);
                        } else if (apiObjKey == 'update_pair') {
                            responseObj.message = "Pair ID 1 was successfully updated.";
                            responseObj.data = null;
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
            module('pair');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_$injector_) {
            $injector = _$injector_;
        }));

        /* ======================================== Specs  ==================================================== */
        describe('pairDetailController', function () {

            beforeEach(function (done) {
                var _$stateParams_ = {
                    dataId: 1,
                };
                sessionSvc = $injector.get('sessionService');
                eventsService = $injector.get('eventsService');
                cmnSvc = $injector.get('commonService');
                pairService = $injector.get('pairService');
                $q = $injector.get('$q');
                $timeout = $injector.get('$timeout');
                $rootScope = $injector.get('$rootScope');
                $controller = $injector.get('$controller');
                scope = $rootScope.$new();

                vm = $controller('pairDetailController', {
                    $scope: scope,
                    $stateParams: _$stateParams_
                });
                pairService.pair[1] = pairResp;
                $rootScope.$digest();
                done();
            });

            it('expect to call getPairByIdSvc', function (done) {
                expect(pairService.getPairByIdSvc).toHaveBeenCalledWith(1);
                done();
            });

            it('expect to populate vm.pairDetail with pair details', function (done) {
                scope.$digest();
                expect(vm.pairDetail.status).toEqual(pairResp.status);
                expect(vm.pairDetail.mev.id).toEqual(pairResp.mev.id);
                expect(vm.pairDetail.mev.name).toEqual(pairResp.mev.name);
                expect(vm.pairDetail.fieldOperator.id).toEqual(pairResp.fieldOperator.id);
                expect(vm.pairDetail.fieldOperator.name).toEqual(pairResp.fieldOperator.name);
                expect(vm.pairDetail.eht.id).toEqual(pairResp.eht.id);
                expect(vm.pairDetail.eht.name).toEqual(pairResp.eht.name);
                expect(vm.pairDetail.startDate).toEqual(pairResp.startDate);
                expect(vm.pairDetail.endDate).toEqual(pairResp.endDate);
                expect(vm.pairDetail.notes[0].id).toEqual(pairResp.notes[0].id);
                expect(vm.pairDetail.notes[0].name).toEqual(pairResp.notes[0].name);
                done();
            });

            it('expect to call event state modified', function (done) {
                expect(eventsService.event_stateModified).toHaveBeenCalledWith(5, jasmine.any(Object));
                done();
            });

            describe('addNote', function () {
                it('expect addNote method to be defined', function () {
                    expect(vm.addNote).toBeDefined();
                });

                it('expect new note to be added', function (done) {
                    vm.misc.noteObj.notes = 'New Dummy Note';
                    vm.pairDetail.notes.notesList = [{
                        "id": 94,
                        "message": "Pair working hour 10am-2pm"
                    }];
                    vm.addNote();
                    scope.$digest();

                    expect(vm.pairDetail.notes.notesList.length).toEqual(2);
                    expect(pairService.addNoteSvc).toHaveBeenCalledWith(jasmine.any(Object));
                    done();
                });

                it('expect to discard note object when update pair api fails', function (done) {
                    hasErrors = true;
                    vm.misc.noteObj.notes = 'New Dummy Note';
                    vm.pairDetail.notes.notesList = [];
                    vm.addNote();

                    expect(vm.pairDetail.notes.notesList.length).toEqual(1);
                    expect(pairService.addNoteSvc).toHaveBeenCalledWith(jasmine.any(Object));

                    scope.$digest();

                    expect(vm.pairDetail.notes.notesList.length).toEqual(0);
                    done();
                });
            });

            describe('editPair', function () {
                it('expect editPair method to be defined', function () {
                    expect(vm.editPair).toBeDefined();
                });

                it('expect isEdit var to be true', function () {
                    vm.editPair();
                    expect(vm.isEdit).toEqual(true);
                });
            });

            describe('clearNote', function () {
                it('expect clearNote method to be defined', function () {
                    expect(vm.clearNote).toBeDefined();
                });

                it('expect to clear note object', function () {
                    vm.clearNote();
                    expect(vm.misc.noteObj.notes).toEqual("");
                });
            });

            describe('toggleNoteWindow', function () {
                it('expect toggleNoteWindow method to be defined', function () {
                    expect(vm.toggleNoteWindow).toBeDefined();
                });

                it('expect to toggle value of showNote var', function () {
                    expect(vm.showNote).toEqual(false);
                    vm.toggleNoteWindow();
                    expect(vm.showNote).toEqual(true);
                });
            });

            describe('updatePair', function () {
                it('expect updatePair method to be defined', function () {
                    expect(vm.updatePair).toBeDefined();
                });

                it('expect to update start and end date of pair', function (done) {
                    vm.misc.updatePairObj.startDate = moment().format('YYYY-MM-DD');
                    vm.misc.updatePairObj.endDate = moment().add(1, 'days').format('YYYY-MM-DD');

                    vm.updatePair();
                    scope.$digest();

                    expect(pairService.updatePairSvc).toHaveBeenCalledWith(jasmine.any(Object), 1);
                    expect(vm.isEdit).toEqual(false);
                    expect(vm.misc.updatePairObj.startDate).toEqual(vm.pairDetail.startDate);
                    expect(vm.misc.updatePairObj.endDate).toEqual(vm.pairDetail.endDate);
                    done();
                });

                describe('when update start and end date of pair api fails', function () {
                    it('expect dates to be reset ', function (done) {
                        hasErrors = true;
                        pairResp.startDate = 1514160000;
                        pairResp.endDate = 1514160000;
                        var originalStartDate = moment(pairResp.startDate * 1000).format('YYYY-MM-DD');
                        var originalEndDate = moment(pairResp.endDate * 1000).format('YYYY-MM-DD');

                        vm.misc.updatePairObj.startDate = '2017-12-25';
                        vm.misc.updatePairObj.endDate = '2017-12-25';

                        vm.updatePair();
                        scope.$digest();

                        expect(vm.isEdit).toEqual(false);
                        expect(vm.misc.updatePairObj.startDate).toEqual(originalStartDate);
                        expect(vm.misc.updatePairObj.endDate).toEqual(originalEndDate);
                        done();
                    });
                });

                describe('when start and end date range is invalid', function () {
                    it('expect invalidDateRange var to be true', function (done) {
                        vm.misc.updatePairObj.startDate = moment().format('YYYY-MM-DD');
                        vm.misc.updatePairObj.endDate = moment().subtract(6, 'days').format('YYYY-MM-DD');

                        vm.updatePair();
                        scope.$digest();

                        expect(vm.isInvalidDateRange).toEqual(false);
                        done();
                    });

                });

                describe('when start and end date are invalid', function () {
                    it('expect date format invalid error to be true', function (done) {
                        vm.misc.updatePairObj.startDate = '28 Jan 2017zzzzzzz';
                        vm.misc.updatePairObj.endDate = '35 Jan 2017';

                        vm.updatePair();
                        scope.$digest();

                        expect(vm.isStartDateFormatValid).toEqual(false);
                        expect(vm.isEndDateFormatValid).toEqual(false);
                        done();
                    });
                });
            });

            describe('when cancel update is clicked', function () {
                it('expect cancelPair method to be defined', function () {
                    expect(vm.cancelPair).toBeDefined();
                });

                it('expect edit mode to be false', function (done) {
                    vm.cancelPair();
                    expect(vm.isEdit).toEqual(false);
                    done();
                });
            });

            describe('isEmptyValidation', function () {
                it('expect to be defined', function () {
                    expect(vm.isEmptyValidation).toBeDefined();
                });

                describe('when attribute is empty', function () {
                    it('expect to returns true ', function (done) {
                        vm.updatePairBtnClicked = true;
                        vm.misc.updatePairObj.startDate = undefined;

                        var response = vm.isEmptyValidation(vm.misc.updatePairObj.startDate);

                        expect(response).toEqual(true);
                        done();
                    });
                });

                describe('when attribute is not empty', function () {
                    it('expect to returns false ', function (done) {
                        vm.updatePairBtnClicked = true;
                        vm.misc.updatePairObj.startDate = '28 Jan 2017';

                        var response = vm.isEmptyValidation(vm.misc.updatePairObj.startDate);

                        expect(response).toEqual(false);
                        done();
                    });
                });

                describe('when update button is not clicked', function () {
                    it('expect isEmptyValidation returns false', function (done) {
                        vm.updatePairBtnClicked = false;
                        vm.misc.updatePairObj.startDate = undefined;

                        var response = vm.isEmptyValidation(vm.misc.updatePairObj.startDate);

                        expect(response).toEqual(false);
                        done();
                    });
                });
            });

            describe('removeNote', function () {
                it('expect removeNote method to be defined', function () {
                    expect(vm.removeNote).toBeDefined();
                });

                it('expect to show alert', function (done) {
                    var noteObj = {};
                    noteObj.id = 95;
                    vm.pairDetail.notes.notesList = [{
                            "id": 94,
                            "message": "Pair working hour 10am-2pm"
                        },
                        {
                            "id": 95,
                            "message": "Pair off time on sunday"
                    }];
                    hasErrors = false;

                    expect(vm.pairDetail.notes.notesList.length).toEqual(2);
                    vm.removeNote(noteObj);
                    scope.$digest();
                    expect(cmnSvc.openModal).toHaveBeenCalledWith('alert', undefined, jasmine.any(Object));
                    done();
                });
            });
        });

        describe('when pair details is already available in service object', function () {

            beforeEach(function (done) {
                var _$stateParams_ = {
                    dataId: 1,
                };
                eventsService = $injector.get('eventsService');
                cmnSvc = $injector.get('commonService');
                pairService = $injector.get('pairService');
                $q = $injector.get('$q');
                $timeout = $injector.get('$timeout');
                $rootScope = $injector.get('$rootScope');
                $controller = $injector.get('$controller');
                scope = $rootScope.$new();
                pairService.pair[1] = pairResp;

                vm = $controller('pairDetailController', {
                    $scope: scope,
                    $stateParams: _$stateParams_
                });
                $rootScope.$digest();
                done();
            });

            it('expect not to call getPairByIdSvc', function (done) {
                expect(pairService.getPairByIdSvc).not.toHaveBeenCalledWith(1);
                done();
            });

            it('expect to populate vm.pairDetail with pair details', function (done) {
                scope.$digest();
                expect(vm.pairDetail.status).toEqual(pairResp.status);
                expect(vm.pairDetail.mev.id).toEqual(pairResp.mev.id);
                expect(vm.pairDetail.mev.name).toEqual(pairResp.mev.name);
                expect(vm.pairDetail.fieldOperator.id).toEqual(pairResp.fieldOperator.id);
                expect(vm.pairDetail.fieldOperator.name).toEqual(pairResp.fieldOperator.name);
                expect(vm.pairDetail.eht.id).toEqual(pairResp.eht.id);
                expect(vm.pairDetail.eht.name).toEqual(pairResp.eht.name);
                expect(vm.pairDetail.startDate).toEqual(pairResp.startDate);
                expect(vm.pairDetail.endDate).toEqual(pairResp.endDate);
                expect(vm.pairDetail.notes[0].id).toEqual(pairResp.notes[0].id);
                expect(vm.pairDetail.notes[0].name).toEqual(pairResp.notes[0].name);
                done();
            });
        });
    });
})();
