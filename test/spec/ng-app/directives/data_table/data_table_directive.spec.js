'use strict';

describe('tsDataTable', function () {

    /* ======================================== App module definition  ==================================================== */
    beforeEach(module('app'));

    /* ======================================== Injection var definition  ==================================================== */
    var service, sessionSvc, cmnSvc, assetSvc, pairSvc, splEvntSvc, $rootScope, $scope, $timeout, $modalFactory, $translate, translationHelper, $httpBackend, $compile, $filter;

    /* ======================================== Global var definition  ==================================================== */
    var directiveElement, isolatedScope, currentLangObj, checkPairConflictSvcResp, createPairSvcHasErrors, createPairSvcSuccessResp, createPairSvcErrResp, deleteSpecialEventSvcResp;

    /* ======================================== Service & other modules definitions  ==================================================== */
    beforeEach(function () {

        module(function ($provide) {

            $provide.service('sessionService', function() {

                var stateObj = {
                    leftMenuItems: [],
                    leftSideMenuStates: {},
                    toOpenTab: {}
                };
                
                var permissionObj = {
                    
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
            
            $provide.service('commonService', function () {

                var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                    var type = getObjType(obj);
                    if (type == 'HTMLCollection') {
                        if (obj.length > 0) {
                            return true;
                        } else if (obj.length == 0) {
                            return false;
                        } else {
                            throw new Error(obj + ' comes to htmlCollection if-else but the length is neither 0 or more than 0');
                        }
                    } else {
                        if (obj == null || obj == undefined)
                            return false;
                        else
                            return true;
                    }
                });

                var loadingMode = jasmine.createSpy('loadingMode');

                var getObjType = jasmine.createSpy('getObjType').and.callFake(function (object) {
                    var prop = {
                        '[object Object]': 'object',
                        '[object Array]': 'array',
                        '[object String]': 'string',
                        '[object Boolean]': 'boolean',
                        '[object Number]': 'number',
                        '[object Null]': 'null',
                        '[object Undefined]': 'undefined',
                        '[object Function]': 'function',
                        '[object Date]': 'date',
                        '[object HTMLDivElement]': 'htmlDivElement',
                        '[object HTMLCollection]': 'htmlCollection',
                        '[object Blob]': 'blob',
                        '[object File]': 'file',
                        '[object MouseEvent]': 'mouse_event',
                        '[object KeyboardEvent]': 'keyboard_event'

                    }
                    return prop[Object.prototype.toString.call(object)];
                });

                var openModal = jasmine.createSpy('openModal');
                
                var processErrorAndShowModal = jasmine.createSpy('processErrorAndShowModal').and.callFake(function(err) {
                    openModal();
                });         
                
                var validateDateTimeFormat = jasmine.createSpy('validateDateTimeFormat').and.callFake(function (datetime, format) {
                    return moment(datetime, format, true).isValid();
                });
                
                return {
                    isObjPresent: isObjPresent,
                    loadingMode: loadingMode,
                    getObjType: getObjType,
                    openModal: openModal,
                    processErrorAndShowModal: processErrorAndShowModal,
                    validateDateTimeFormat: validateDateTimeFormat,
                };
            });

            $provide.service('assetService', function ($q) {

                var getMevsSvcResp = [
                    {
                        id: 1,
                        name: "MEV1001",
                        plateNumber: "SGX1001E",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                        status: 1,
                        baseLocation: {
                            id: 2,
                            name: "25 Kallang Avenue"
                        },
                        fieldOperators: [
                            {
                                id: 1,
                                name: "FO1"
                            },
                            {
                                id: 2,
                                name: "FO2"
                            }
                        ],
                        eht: {
                            id: 1,
                            name: 'EHT1001'
                        },
                        mileage: 21,
                        index: 0
                    },
                    {
                        id: 2,
                        name: "MEV1002",
                        plateNumber: "SGX1002E",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                        status: 1,
                        baseLocation: {
                            id: 2,
                            name: "25 Kallang Avenue"
                        },
                        fieldOperators: [
                            {
                                id: 1,
                                name: "FO1"
                            },
                            {
                                id: 2,
                                name: "FO2"
                            }
                        ],
                        eht: {
                            id: 1,
                            name: 'EHT1002'
                        },
                        mileage: 21,
                        index: 1
                    },
                    {
                        id: 3,
                        name: "MEV1003",
                        plateNumber: "SGX1003E",
                        imageUrl: null,
                        status: 0,
                        baseLocation: {
                            id: 2,
                            name: "25 Kallang Avenue"
                        },
                        fieldOperators: [],
                        eht: {},
                        mileage: 21,
                        index: 2
                    }
                ];

                var getFieldOperatorsSvcResp = [
                    {
                        id: 1,
                        name: "FO 1",
                        loginStatus: true,
                        phoneNumber: "65-98765432",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                        mevs: [
                            {
                                id: 1,
                                name: "MEV1001",
                                plateNumber: "SGX1001E",
                                pairId: 1
                            }
                        ],
                        eht: {},
                        index: 0
                    },
                    {
                        id: 2,
                        name: "FO 2",
                        loginStatus: false,
                        phoneNumber: "65-98761234",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                        mevs: [
                            {
                                id: 2,
                                name: "MEV1002",
                                plateNumber: "SGX1002E",
                                pairId: 2
                            }
                        ],
                        eht: {},
                        index: 1
                    },
                    {
                        id: 3,
                        name: "FO 3",
                        loginStatus: null,
                        phoneNumber: null,
                        imageUrl: null,
                        mevs: [],
                        eht: {},
                        index: 2
                    }
                ];

                var getMevsSvc = jasmine.createSpy('getMevsSvc').and.callFake(function () {
                    return $q.when(getMevsSvcResp);
                });

                var getFieldOperatorsSvc = jasmine.createSpy('getFieldOperatorsSvc').and.callFake(function () {
                    return $q.when(getFieldOperatorsSvcResp);
                });

                return {
                    getMevsSvc: getMevsSvc,
                    getFieldOperatorsSvc: getFieldOperatorsSvc
                };

            });

            $provide.service('pairService', function ($q) {

                var checkPairConflictSvc = jasmine.createSpy('checkPairConflictSvc').and.callFake(function (checkConflictPairDataObj) {
                    return $q.when(checkPairConflictSvcResp);
                });

                var createPairSvc = jasmine.createSpy('createPairSvc').and.callFake(function (createPairDataObj) {
                    if (createPairSvcHasErrors) {
                        return $q.reject(createPairSvcErrResp);
                    } else {
                        return $q.when(createPairSvcSuccessResp);
                    }
                });

                return {
                    checkPairConflictSvc: checkPairConflictSvc,
                    createPairSvc: createPairSvc
                };

            });

            $provide.service('specialEventService', function ($q) {

                var deleteSpecialEventSvc = jasmine.createSpy('deleteSpecialEventSvc').and.callFake(function (specialEventId) {
                    return $q.when(deleteSpecialEventSvcResp);
                });

                return {
                    deleteSpecialEventSvc: deleteSpecialEventSvc
                };

            });

            $provide.service('tsDataTableDirectiveService', function () {

            });
        });

    });

    /* ======================================== Injector definition  ==================================================== */


    /* ======================================== Dependency injections & spies setup  ==================================================== */
    beforeEach(inject(function (_sessionService_, _commonService_, _assetService_, _pairService_, _specialEventService_, _tsDataTableDirectiveService_, _$rootScope_, _$timeout_, ModalFactory, _$translate_, _translationHelper_, _$httpBackend_, _$compile_, _$filter_) {
        sessionSvc = _sessionService_;
        cmnSvc = _commonService_;
        assetSvc = _assetService_;
        pairSvc = _pairService_;
        splEvntSvc = _specialEventService_;
        service = _tsDataTableDirectiveService_;
        $rootScope = _$rootScope_;
        $scope = _$rootScope_.$new();
        $timeout = _$timeout_;
        $modalFactory = ModalFactory;
        $translate = _$translate_;
        translationHelper = _translationHelper_;
        currentLangObj = translationHelper.getTranslationType($translate.use());
        $httpBackend = _$httpBackend_;
        $compile = _$compile_;
        $filter = _$filter_;
    }));

    beforeEach(function () {
        $scope.data = {
            title: '',
            type: '',
            currentTab: '',
            list: []
        };
        directiveElement = getCompiledElement($scope);
        isolatedScope = directiveElement.isolateScope();
    });

    /* ========================================  Element compilation  ==================================================== */
    function getCompiledElement(scopeObj) {
        var element = angular.element('<ts-data-table data="data"></ts-data-table>');
        var initializedElement = $compile(element)(scopeObj);
        $scope.$digest();
        return initializedElement;
    }

    /* ======================================== Unit Testing Specs  ==================================================== */
    describe('data property', function () {

        it('expect isolated scope to have property data defined', function () {
            expect(isolatedScope.data).toBeDefined();
        });

        it('expect data property on isolatedScope to be two-way bound', function () {
            isolatedScope.data.type = 'value';
            expect($scope.data.type).toEqual('value');
        });

    });

    describe('newXXX', function () {

        it('expect newXXX to be defined', function () {
            expect(isolatedScope.newXXX).toBeDefined();
        });

        describe('when new view has a defined state', function () {

            var obj;

            beforeEach(function () {
                spyOn(isolatedScope, 'goToPage');
                obj = {
                    stateName: 'root.asset'
                };
            });

            it('expect to call goToPage of directive\'s isolated scope', function () {
                isolatedScope.newXXX(obj);
                expect(isolatedScope.goToPage).toHaveBeenCalledWith(obj.stateName, undefined, undefined, undefined, true);
            })

        })

        describe('when new view is set to open as modal', function () {

            beforeEach(function () {
                var modalDataObj = {};
                isolatedScope.misc.btnList.push({
                    openAsModal: true,
                    modalDataObj: modalDataObj,
                    openModalFn: function () {},
                    lbl: 'ASSETS.PAIR.NEW_PAIR_LABEL'
                });
                spyOn(isolatedScope.misc.btnList[0], 'openModalFn');
            })

            it('expect to trigger object\'s openModal function', function () {
                isolatedScope.newXXX(isolatedScope.misc.btnList[0]);
                expect(isolatedScope.misc.btnList[0].openModalFn).toHaveBeenCalledWith(isolatedScope.misc.btnList[0].modalDataObj);
            });

            describe('when object contains a watch function', function () {

                beforeEach(function () {
                    isolatedScope.misc.btnList[0].watchFn = function (modalDataObjArg) {};
                    spyOn(isolatedScope.misc.btnList[0], 'watchFn');
                });

                it('expect to trigger object\'s watchFn', function () {
                    isolatedScope.newXXX(isolatedScope.misc.btnList[0]);
                    expect(isolatedScope.misc.btnList[0].watchFn).toHaveBeenCalledWith(isolatedScope.misc.btnList[0].modalDataObj);
                });

            });

        });

    });

    describe('sortRecordsByCol', function () {

        it('expect sortRecordsByCol to be defined', function () {
            expect(isolatedScope.sortRecordsByCol).toBeDefined();
        });

        it('expect to set sortCol for the list to argument colName', function () {
            isolatedScope.misc.sortCol.colName = '';
            isolatedScope.sortRecordsByCol('name');
            expect(isolatedScope.misc.sortCol.colName).toEqual('name');
        })

        describe('when current sort column is the same as argument colName', function () {

            beforeEach(function () {
                isolatedScope.misc.sortCol.colName = 'name';
            });

            describe('when current sorting order is ascending', function () {

                beforeEach(function () {
                    isolatedScope.misc.sortCol.order = 0;
                });

                it('expect to set sorting order to descending', function () {
                    isolatedScope.sortRecordsByCol('name');
                    expect(isolatedScope.misc.sortCol.order).toEqual(1);
                })

            });

            describe('when current sorting order is descending', function () {

                beforeEach(function () {
                    isolatedScope.misc.sortCol.order = 1;
                });

                it('expect to set sorting order to ascending', function () {
                    isolatedScope.sortRecordsByCol('name');
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                })

            });

        });

        describe('when current sort column is different from argument colName', function () {

            beforeEach(function () {
                isolatedScope.misc.sortCol.name = 'name';
            });

            describe('when current sorting order is ascending', function () {

                beforeEach(function () {
                    isolatedScope.misc.sortCol.order = 0;
                });

                it('expect to set sorting order to ascending', function () {
                    isolatedScope.sortRecordsByCol('status');
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                })

            });

            describe('when current sorting order is descending', function () {

                beforeEach(function () {
                    isolatedScope.misc.sortCol.order = 1;
                });

                it('expect to set sorting order to ascending', function () {
                    isolatedScope.sortRecordsByCol('status');
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                })

            });

        });

    });

    describe('openSearchCol', function () {

        it('expect openSearchCol to be defined', function () {
            expect(isolatedScope.openSearchCol).toBeDefined();
        });

        it('expect to set header\'s isSearchOpen to true', function () {
            isolatedScope.misc.headerList = [
                {
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: true,
                    lbl: 'ASSETS.MISC.NAME_LABEL',
                    class: 'assetNameLbl',
                    attrName: 'name'
                }
            ];
            isolatedScope.openSearchCol(isolatedScope.misc.headerList[0]);
            expect(isolatedScope.misc.headerList[0].isSearchOpen).toBeTruthy();
        });

        it('expect to listen for changes in search term and update searchFilterQuery', function () {
            isolatedScope.misc.headerList = [
                {
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: true,
                    lbl: 'ASSETS.MISC.NAME_LABEL',
                    class: 'assetNameLbl',
                    attrName: 'name'
                }
            ];
            isolatedScope.openSearchCol(isolatedScope.misc.headerList[0]);
            $scope.$digest();
            isolatedScope.misc.headerList[0].searchTerm = 'MEV';
            $scope.$digest();
            expect(isolatedScope.misc.searchFilterQuery[isolatedScope.misc.headerList[0].attrName]).toEqual('MEV');
            isolatedScope.misc.headerList[0].searchTerm = 'MEV 1001';
            $scope.$digest();
            expect(isolatedScope.misc.searchFilterQuery[isolatedScope.misc.headerList[0].attrName]).toEqual('MEV 1001');
        });

    });

    describe('closeSearchCol', function () {

        it('expect closeSearchCol to be defined', function () {
            expect(isolatedScope.closeSearchCol).toBeDefined();
        });

        describe('when header\'s search term is empty', function () {

            beforeEach(function () {
                isolatedScope.misc.headerList = [
                    {
                        hasSearch: true,
                        isSearchOpen: false,
                        searchTerm: '',
                        hasAscendingDescending: true,
                        lbl: 'ASSETS.MISC.NAME_LABEL',
                        class: 'assetNameLbl',
                        attrName: 'name'
                    }
                ];
                isolatedScope.openSearchCol(isolatedScope.misc.headerList[0]);
                $scope.$digest();
            });

            it('expect to set header\'s isSearchOpen to false', function () {
                isolatedScope.closeSearchCol(isolatedScope.misc.headerList[0]);
                expect(isolatedScope.misc.headerList[0].isSearchOpen).toBeFalsy();
            });

            it('expect to stop listening for changes in search term and not update searchFilterQuery', function () {
                isolatedScope.closeSearchCol(isolatedScope.misc.headerList[0]);
                $scope.$digest();
                isolatedScope.misc.headerList[0].searchTerm = 'MEV 1001';
                $scope.$digest();
                expect(isolatedScope.misc.searchFilterQuery[isolatedScope.misc.headerList[0].attrName]).toBeUndefined();
            });

        });

        describe('when header\'s search term is not empty', function () {

            beforeEach(function () {
                isolatedScope.misc.headerList = [
                    {
                        hasSearch: true,
                        isSearchOpen: false,
                        searchTerm: 'MEV',
                        hasAscendingDescending: true,
                        lbl: 'ASSETS.MISC.NAME_LABEL',
                        class: 'assetNameLbl',
                        attrName: 'name'
                    }
                ];
                isolatedScope.openSearchCol(isolatedScope.misc.headerList[0]);
                $scope.$digest();

            });

            it('expect header\'s isSearchOpen to remain true', function () {
                isolatedScope.closeSearchCol(isolatedScope.misc.headerList[0]);
                expect(isolatedScope.misc.headerList[0].isSearchOpen).toBeTruthy();
            });

            it('expect to not stop listening for changes in search term and not update searchFilterQuery', function () {
                isolatedScope.closeSearchCol(isolatedScope.misc.headerList[0]);
                $scope.$digest();
                isolatedScope.misc.headerList[0].searchTerm = 'MEV 1001';
                $scope.$digest();
                expect(isolatedScope.misc.searchFilterQuery[isolatedScope.misc.headerList[0].attrName]).toEqual('MEV 1001');
            });

        });

    });

    describe('goToPage', function () {

        beforeEach(function () {
            spyOn($rootScope, '$emit');
        })

        it('expect goToPage to be defined', function () {
            expect(isolatedScope.goToPage).toBeDefined();
        });

        it('expect $emit to have been called on rootScope', function () {
            isolatedScope.goToPage('root.create_pair', 1, 2, 3, false);
            expect($rootScope.$emit).toHaveBeenCalledWith(
                'goToPage', {
                    pageName: 'root.create_pair',
                    unUsedPageId: 1,
                    unwantedStateDataId: 2,
                    wantedStateId: 3,
                    toOpenAsTab: false
                }
            )
        });

    });

    describe('editResource', function () {

        it('expect to be defined', function () {
            expect(isolatedScope.editResource).toBeDefined();
        });

        describe('when resource to be edited is special event', function () {

            it('expect to navigate to special event edit view', function () {
                spyOn(isolatedScope, 'goToPage');

                isolatedScope.editResource('specialEvent', 10000);
                expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.edit_special_event', 1, 10000, 10000, true);
            });

        });

    });

    describe('deleteSpecialEvent', function () {

        it('expect to be defined', function () {
            expect(isolatedScope.deleteSpecialEvent).toBeDefined();
        });

        it('expect to display confirmation message popup', function () {
            var dataObj = {
                msgList: [currentLangObj.SPECIAL_EVENTS.DELETION_CONFIRMATION_MESSAGE],
                yesBtn: jasmine.any(Function)
            };
            isolatedScope.deleteSpecialEvent(10000);
            expect(cmnSvc.openModal).toHaveBeenCalledWith('alert', undefined, dataObj);
        });

    });

    describe('deletePair', function () {

        it('expect to be defined', function () {
            expect(isolatedScope.deletePair).toBeDefined();
        });

        it('expect to display confirmation message popup', function () {
            var dataObj = {
                msgList: [currentLangObj.ASSETS.PAIR.DELETION_CONFIRMATION_MESSAGE, currentLangObj.ASSETS.PAIR.DELETION_CONFIRMATION_SUB_MESSAGE],
                yesBtn: jasmine.any(Function)
            };
            isolatedScope.deletePair(10000);
            expect(cmnSvc.openModal).toHaveBeenCalledWith('alert', undefined, dataObj);
        });

    });

    describe('deleteJob', function() {

        it('expect to be defined', function() {
            expect(isolatedScope.deleteJob).toBeDefined();
        });

        it('expect to display confirmation message popup', function() {
            var dataObj = {
                msgList: [currentLangObj.JOB_UPLOAD.DELETION_SUCCESS_MESSAGE],
                yesBtn: jasmine.any(Function)
            };
            isolatedScope.deleteJob(0);
            expect(cmnSvc.openModal).toHaveBeenCalledWith('alert', undefined, dataObj);
        });

    });

    describe('showJobPriority', function() {

        beforeEach(function() {
            isolatedScope.data = {};
            isolatedScope.data.priorities = [
                {
                    "id": 1,
                    "name": "High"
                },
                {
                    "id": 2,
                    "name": "Medium"
                },
                {
                    "id": 3,
                    "name": "Low"
                }
            ];
        });
        var priorityList = [
            {
                id: 1,
                name: 'High'
            },
            {
                id: 2,
                name: 'Medium'
            },
            {
                id: 3,
                name: 'Low'
            }
        ];
        var jobObj = {};
        it('expect to be defined', function() {
            expect(isolatedScope.showJobPriority).toBeDefined();
        });

        describe('when showJobPriority is called with job having valid priority id', function(){
            it('expect to return the name of priority', function(){
                var actualResponse;
                jobObj.priorityId = priorityList[0].id;
                actualResponse = isolatedScope.showJobPriority(jobObj);
                isolatedScope.$digest();

                expect(priorityList[0].name).toEqual(actualResponse);
            });
        });

        describe('when showJobPriority is called with job having invalid priority id', function(){
            it('expect to return the name of priority', function(){
                var expectedResponse = '';
                var actualResponse;
                jobObj.priorityId = 4;
                actualResponse = isolatedScope.showJobPriority(jobObj);
                isolatedScope.$digest();

                expect(expectedResponse).toEqual(actualResponse);
            });
        });

        describe('when showJobPriority is called with job having no priority id', function(){
            it('expect to return the name of priority', function(){
                var expectedResponse = '';
                var expectedResponse = '';
                var actualResponse;
                jobObj.priorityId = null;
                actualResponse = isolatedScope.showJobPriority(jobObj);
                isolatedScope.$digest();

                expect(expectedResponse).toEqual(actualResponse);
            });
        });
    });

    describe('showJobLocationType', function() {

        beforeEach(function() {
            isolatedScope.data = {};
            isolatedScope.data.locationTypeList = [
                {
                    "id": 1,
                    "name": "Location1"
                },
                {
                    "id": 2,
                    "name": "Location2"
                },
                {
                    "id": 3,
                    "name": "Location3"
                }
            ];
        });
        var locationTypeList = [
            {
                id: 1,
                name: 'Location1'
            },
            {
                id: 2,
                name: 'Location2'
            },
            {
                id: 3,
                name: 'Location3'
            }
        ];
        var jobObj = {};
        it('expect to be defined', function() {
            expect(isolatedScope.showJobLocationType).toBeDefined();
        });

        describe('when showJobLocationType is called with job having valid job location type id', function(){
            it('expect to return the name of location', function(){
                var actualResponse;
                jobObj.locationType = locationTypeList[0].id;
                actualResponse = isolatedScope.showJobLocationType(jobObj);
                isolatedScope.$digest();

                expect(locationTypeList[0].name).toEqual(actualResponse);
            });
        });

        describe('when showJobLocationType is called with job having invalid job location id', function(){
            it('expect to return the name of priority', function(){
                var expectedResponse = '';
                var actualResponse;
                jobObj.locationType = 4;
                actualResponse = isolatedScope.showJobLocationType(jobObj);
                isolatedScope.$digest();

                expect(expectedResponse).toEqual(actualResponse);
            });
        });

        describe('when showJobLocationType is called with job having no location type id', function(){
            it('expect to return the name of location', function(){
                var expectedResponse = '';
                var expectedResponse = '';
                var actualResponse;
                jobObj.locationType = null;
                actualResponse = isolatedScope.showJobLocationType(jobObj);
                isolatedScope.$digest();

                expect(expectedResponse).toEqual(actualResponse);
            });
        });
    });

    /* ======================================== BDD Testing Specs  ==================================================== */
    /* 
        These are a combination of BDD testing and Angular UI action trigger
        These should probably be moved to separate folder/file for BDD specs 
    */
    /* 
        TODO: BDD Specs for job upload directive 
    */
    describe('when data.type is assets', function () {

        beforeEach(function () {
            $scope.data = {
                title: '',
                type: 'assets',
                currentTab: '',
                list: []
            };
            directiveElement = getCompiledElement($scope);
            isolatedScope = directiveElement.isolateScope();
        });

        it('expect btnList to contain create-pair button', function () {
            expect(isolatedScope.misc.btnList.length).toEqual(1);
            var joc = jasmine.objectContaining({
                openAsModal: true,
                modalDataObj: jasmine.any(Object),
                openModalFn: jasmine.any(Function),
                watchFn: jasmine.any(Function),
                lbl: 'ASSETS.PAIR.NEW_PAIR_LABEL'
            });
            expect(isolatedScope.misc.btnList[0]).toEqual(joc);
        });

        describe('when currentTab is changed', function () {

            beforeEach(function () {
                isolatedScope.misc.headerList = [];
                isolatedScope.misc.sortCol.colName = '';
                isolatedScope.misc.sortCol.order = 0;
                isolatedScope.misc.searchFilterQuery = '';
            });

            it('expect searchFilterQuery to be cleared', function () {
                isolatedScope.misc.searchFilterQuery = 'value';
                isolatedScope.data.currentTab = 'allMevs';
                $scope.$digest();
                expect(isolatedScope.misc.searchFilterQuery).toEqual('');
            })

            describe('to mev', function () {

                beforeEach(function () {
                    isolatedScope.data.currentTab = 'allMevs';
                    $scope.$digest();
                });

                it('expect headerList to contain mev attributes', function () {
                    var joc = jasmine.objectContaining;
                    var expectedResponse = [
                        joc({
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.STATUS_LABEL',
                            class: 'assetStatusLbl',
                            attrName: 'status'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.NAME_LABEL',
                            class: 'assetNameLbl',
                            attrName: 'name'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MEV.PLATE_NUMBER_LABEL',
                            class: 'assetPlateNumberLbl',
                            attrName: 'plateNumber'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.BASE_LABEL',
                            class: 'assetBaseLbl',
                            attrName: 'baseLocation'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.ZONE_LABEL',
                            class: 'assetZoneLbl',
                            attrName: 'zone'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: false,
                            lbl: 'ASSETS.PAIR.PAIR_LABEL',
                            class: 'assetPairLbl',
                            attrName: 'pairNameForFOs'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: false,
                            lbl: 'ASSETS.EHT.EHT_LABEL',
                            class: 'assetEhtLbl',
                            attrName: 'ehtName'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MEV.MILEAGE_LABEL',
                            class: 'assetMileageLbl',
                            attrName: 'mileage'
                        })
                    ];
                    expect(isolatedScope.misc.headerList).toEqual(expectedResponse);
                });

                it('expect sort column to be set to name', function () {
                    expect(isolatedScope.misc.sortCol.colName).toEqual('name');
                });

                it('expect sort column order to be set to ascending', function () {
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                });

            });

            describe('to field operator', function () {

                beforeEach(function () {
                    isolatedScope.data.currentTab = 'allFieldOperators';
                    $scope.$digest();
                });

                it('expect headerList to contain field operator attributes', function () {
                    var joc = jasmine.objectContaining;
                    var expectedResponse = [
                        joc({
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.STATUS_LABEL',
                            class: 'assetStatusLbl',
                            attrName: 'status'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.NAME_LABEL',
                            class: 'assetNameLbl',
                            attrName: 'name'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: false,
                            lbl: 'ASSETS.PAIR.PAIR_LABEL',
                            class: 'assetPairLbl',
                            attrName: 'pairNameForMEVs'
                        })
                    ];
                    expect(isolatedScope.misc.headerList).toEqual(expectedResponse);
                });

                it('expect sort column to be set to name', function () {
                    expect(isolatedScope.misc.sortCol.colName).toEqual('name');
                });

                it('expect sort column order to be set to ascending', function () {
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                });

            });

            describe('to eht', function () {

                beforeEach(function () {
                    isolatedScope.data.currentTab = 'allEhts';
                    $scope.$digest();
                });

                it('expect headerList to contain eht attributes', function () {
                    var joc = jasmine.objectContaining;
                    var expectedResponse = [
                        joc({
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.STATUS_LABEL',
                            class: 'assetStatusLbl',
                            attrName: 'status'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.NAME_LABEL',
                            class: 'assetNameLbl',
                            attrName: 'name'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: false,
                            lbl: 'ASSETS.MEV.MEV_LABEL',
                            class: 'assetMevLbl',
                            attrName: 'mevName'
                        })
                    ];
                    expect(isolatedScope.misc.headerList).toEqual(expectedResponse);
                });

                it('expect sort column to be set to name', function () {
                    expect(isolatedScope.misc.sortCol.colName).toEqual('name');
                });

                it('expect sort column order to be set to ascending', function () {
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                });

            });

            describe('to pair', function () {

                beforeEach(function () {
                    isolatedScope.data.currentTab = 'allPairs';
                    $scope.$digest();
                });

                it('expect headerList to contain field operator attributes', function () {
                    var joc = jasmine.objectContaining;
                    var expectedResponse = [
                        joc({
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.STATUS_LABEL',
                            class: 'assetStatusLbl',
                            attrName: 'status'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MEV.MEV_LABEL',
                            class: 'assetMevLbl',
                            attrName: 'mevName'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.FIELD_OPERATOR.FIELD_OPERATOR_SHORT_LABEL',
                            class: 'assetFieldOperatorLbl',
                            attrName: 'fieldOperatorName'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.EHT.EHT_LABEL',
                            class: 'assetEhtLbl',
                            attrName: 'ehtName'
                        }),
                        joc({
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.ZONE_LABEL',
                            class: 'assetZoneLbl',
                            attrName: 'pairZone'
                        }),
                        joc({
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.START_DATE_LABEL',
                            class: 'assetStartDateLbl',
                            attrName: 'startDate'
                        }),
                        joc({
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ASSETS.MISC.END_DATE_LABEL',
                            class: 'assetEndDateLbl',
                            attrName: 'endDate'
                        }),
                        joc({
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: false,
                            lbl: 'COMMON.ACTIONS.ACTIONS',
                            class: 'assetActionsLbl',
                            attrName: ''
                        })
                    ];
                    expect(isolatedScope.misc.headerList).toEqual(expectedResponse);
                });

                it('expect sort column to be set to mevName', function () {
                    expect(isolatedScope.misc.sortCol.colName).toEqual('mevName');
                });

                it('expect sort column order to be set to ascending', function () {
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                });

            });

        });

        describe('when new-pair button is clicked', function () {

            var isolatedScopeWatchersCount;

            beforeEach(function (done) {
                spyOn(isolatedScope, 'newXXX').and.callThrough();

                isolatedScopeWatchersCount = isolatedScope.$$watchers.length;

                isolatedScope.data.currentTab = 'allPairs';
                var btnElts = directiveElement.find('button');
                if (btnElts.length == 1) {
                    angular.element(btnElts[0]).triggerHandler('click');

                    spyOn(isolatedScope.misc.btnList[0].createPairModal, 'activate').and.callThrough();
                    spyOn(isolatedScope.misc.btnList[0].createPairModal, 'deactivate').and.callThrough();
                    spyOn(isolatedScope.misc.btnList[0].createPairModal, 'destroy').and.callThrough();

                    $scope.$digest();
                }
                done();
            });

            it('expect newXXX to be called with pair-button-object', function () {
                expect(isolatedScope.newXXX).toHaveBeenCalledWith(isolatedScope.misc.btnList[0]);
            });

            it('expect to trigger loading modal display', function () {
                expect(cmnSvc.loadingMode).toHaveBeenCalledWith(true);
            });

            it('expect to close loading modal', function (done) {
                expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                done();
            });

            it('expect to populate modal object with mevs and field operators list', function (done) {
                expect(isolatedScope.misc.btnList[0].modalDataObj.mevList.length).toEqual(3);
                expect(isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorList.length).toEqual(3);
                done();
            });

            it('expect to trigger watchers on pair attributes', function (done) {
                expect(isolatedScope.$$watchers.length).toEqual(isolatedScopeWatchersCount + 4);
                done();
            });

            describe('when all pair attributes are selected', function () {

                beforeEach(function (done) {
                    $scope.$digest();
                    isolatedScope.misc.btnList[0].modalDataObj.mevSelected = isolatedScope.misc.btnList[0].modalDataObj.mevList[0];
                    isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorSelected = isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorList[0];
                    var currentTime = moment();
                    isolatedScope.misc.btnList[0].modalDataObj.pairStartDateSelected = currentTime.format('YYYY-MM-DD');
                    isolatedScope.misc.btnList[0].modalDataObj.pairEndDateSelected = currentTime.add(1, 'day').format('YYYY-MM-DD');
                    $scope.$digest();
                    done();
                });

                it('expect to call checkPairConflictSvc', function (done) {
                    expect(pairSvc.checkPairConflictSvc).toHaveBeenCalledWith({
                        mev_id: isolatedScope.misc.btnList[0].modalDataObj.mevSelected.id,
                        field_operator_id: isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorSelected.id,
                        start_date: isolatedScope.misc.btnList[0].modalDataObj.pairStartDateSelected,
                        end_date: isolatedScope.misc.btnList[0].modalDataObj.pairEndDateSelected
                    });
                    done();
                });

                describe('when there are no conflicting pairs', function () {

                    beforeEach(function (done) {
                        isolatedScope.misc.btnList[0].modalDataObj.pairStartDateSelected = (moment().add(2, 'day')).format('YYYY-MM-DD');
                        isolatedScope.misc.btnList[0].modalDataObj.pairEndDateSelected = (moment().add(5, 'day')).format('YYYY-MM-DD');
                        checkPairConflictSvcResp = null;
                        $scope.$digest();
                        done();
                    });

                    it('expect to validate pair', function (done) {
                        expect(isolatedScope.misc.btnList[0].modalDataObj.isPairValid).toBeTruthy();
                        expect(isolatedScope.misc.btnList[0].modalDataObj.conflictingPairs).toEqual(null);
                        done();
                    });

                });

                describe('when there are conflicting pairs', function () {

                    beforeEach(function (done) {
                        checkPairConflictSvcResp = [
                            {
                                id: 1,
                                status: 1,
                                mev: {
                                    id: isolatedScope.misc.btnList[0].modalDataObj.mevList[1].id,
                                    name: isolatedScope.misc.btnList[0].modalDataObj.mevList[1].name,
                                },
                                fieldOperator: {
                                    id: isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorList[1].id,
                                    name: isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorList[1].name
                                },
                                eht: null,
                                startDate: isolatedScope.misc.btnList[0].modalDataObj.pairStartDateSelected,
                                endDate: isolatedScope.misc.btnList[0].modalDataObj.pairEndDateSelected
                            },
                            {
                                id: 2,
                                status: 1,
                                mev: {
                                    id: isolatedScope.misc.btnList[0].modalDataObj.mevList[0].id,
                                    name: isolatedScope.misc.btnList[0].modalDataObj.mevList[0].name,
                                },
                                fieldOperator: {
                                    id: isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorList[0].id,
                                    name: isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorList[0].name
                                },
                                eht: null,
                                startDate: isolatedScope.misc.btnList[0].modalDataObj.pairStartDateSelected,
                                endDate: isolatedScope.misc.btnList[0].modalDataObj.pairEndDateSelected
                            }
                        ];
                        isolatedScope.misc.btnList[0].modalDataObj.mevSelected = isolatedScope.misc.btnList[0].modalDataObj.mevList[1];
                        isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorSelected = isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorList[1];
                        $scope.$digest();
                        done();
                    });

                    it('expect to invalidate pair', function (done) {
                        expect(isolatedScope.misc.btnList[0].modalDataObj.isPairValid).toBeFalsy();
                        expect(isolatedScope.misc.btnList[0].modalDataObj.conflictingPairs).toEqual(checkPairConflictSvcResp);
                        done();
                    });

                });

                describe('when new pair is submitted for creation', function () {

                    beforeEach(function (done) {
                        cmnSvc.loadingMode.calls.reset();

                        spyOn(isolatedScope, 'goToPage');

                        createPairSvcHasErrors = false;
                        createPairSvcSuccessResp = {
                            id: 1
                        };
                        isolatedScope.misc.btnList[0].modalDataObj.createPair();
                        done();
                    });

                    it('expect to display loading modal', function () {
                        expect(cmnSvc.loadingMode).toHaveBeenCalledWith(true);
                    });

                    it('expect to call createPairSvc', function () {
                        var currentTime = moment();
                        expect(pairSvc.createPairSvc).toHaveBeenCalledWith({
                            mev_id: isolatedScope.misc.btnList[0].modalDataObj.mevList[0].id,
                            field_operator_id: isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorList[0].id,
                            start_date: currentTime.format('YYYY-MM-DD'),
                            end_date: currentTime.add(1, 'day').format('YYYY-MM-DD'),
                            status: 1,
                            notes: []
                        });

                    });

                    describe('when pair creation is successful', function () {

                        beforeEach(function (done) {
                            $scope.$digest();
                            done();
                        })

                        it('expect to close loading modal', function (done) {
                            expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                            done();
                        });

                        it('expect to stop watchers on pair attributes', function (done) {
                            expect(isolatedScope.$$watchers.length).toEqual(isolatedScopeWatchersCount);
                            done();
                        })

                        it('expect to destroy pair creation modal', function (done) {
                            expect(isolatedScope.misc.btnList[0].createPairModal.destroy).toHaveBeenCalled();
                            done();
                        });

                        it('expect to display success modal', function (done) {
                            expect(cmnSvc.openModal).toHaveBeenCalledWith(
                                'success',
                                undefined, {
                                    msgList: ['Congratulations!', 'Pair #1 created successfully']
                                }
                            );
                            done();
                        });

                        it('expect to redirect to pair details tab', function (done) {
                            expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.pair_detail', 1, 1, 1, true);
                            done();
                        });

                        describe('when new-pair button is clicked again', function () {

                            beforeEach(function (done) {
                                var btnElts = directiveElement.find('button');
                                if (btnElts.length == 1) {
                                    angular.element(btnElts[0]).triggerHandler('click');
                                    $scope.$digest();
                                }
                                done();
                            });

                            it('expect pair attribute selections to be cleared', function (done) {
                                expect(isolatedScope.misc.btnList[0].modalDataObj.mevSelected).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorSelected).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.pairStartDateSelected).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.pairEndDateSelected).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.conflictingPairs).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.isPairValid).toBeFalsy();
                                done();
                            });

                        });

                    });

                    describe('when pair creation fails', function () {

                        beforeEach(function (done) {
                            cmnSvc.loadingMode.calls.reset();
                            cmnSvc.openModal.calls.reset();
                            isolatedScope.misc.btnList[0].createPairModal.destroy.calls.reset();

                            createPairSvcHasErrors = true;
                            createPairSvcErrResp = {message:'Validation Error',data:['Field Operator ID 1 is already paired with Mev ID 1']};

                            isolatedScope.misc.btnList[0].modalDataObj.createPair();
                            $scope.$digest();
                            done();
                        });

                        it('expect to close loading modal', function (done) {
                            expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                            done();
                        });

                        it('expect to stop watchers on pair attributes', function (done) {
                            expect(isolatedScope.$$watchers.length).toEqual(isolatedScopeWatchersCount);
                            done();
                        })

                        it('expect to destroy pair creation modal', function (done) {
                            expect(isolatedScope.misc.btnList[0].createPairModal.destroy).toHaveBeenCalled();
                            done();
                        });

                        it('expect to display error modal', function (done) {
                            expect(cmnSvc.processErrorAndShowModal).toHaveBeenCalledWith(createPairSvcErrResp);
                            done();
                        });

                        describe('when new-pair button is clicked again', function () {

                            beforeEach(function (done) {
                                var btnElts = directiveElement.find('button');
                                if (btnElts.length == 1) {
                                    angular.element(btnElts[0]).triggerHandler('click');
                                    $scope.$digest();
                                }
                                done();
                            });

                            it('expect pair attribute selections to be cleared', function (done) {
                                expect(isolatedScope.misc.btnList[0].modalDataObj.mevSelected).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorSelected).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.pairStartDateSelected).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.pairEndDateSelected).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.conflictingPairs).toBeNull();
                                expect(isolatedScope.misc.btnList[0].modalDataObj.isPairValid).toBeFalsy();
                                done();
                            });

                        });

                    });

                });

                describe('when pair creation modal is cancelled', function () {

                    beforeEach(function (done) {
                        isolatedScope.misc.btnList[0].createPairModal.deactivate.calls.reset();
                        isolatedScope.misc.btnList[0].createPairModal.destroy.calls.reset();

                        isolatedScopeWatchersCount = isolatedScope.$$watchers.length;

                        jasmine.clock().install();

                        isolatedScope.misc.btnList[0].modalDataObj.cancel();
                        done();
                    });

                    afterEach(function () {
                        jasmine.clock().uninstall();
                    })

                    it('expect to deactivate pair creation modal', function (done) {
                        expect(isolatedScope.misc.btnList[0].createPairModal.deactivate).toHaveBeenCalled();
                        done();
                    });

                    it('expect to destroy pair creation modal', function (done) {
                        jasmine.clock().tick(61);
                        expect(isolatedScope.misc.btnList[0].createPairModal.destroy).toHaveBeenCalled();
                        done();
                    });

                    it('expect to stop watchers on pair attributes', function (done) {
                        jasmine.clock().tick(61);
                        expect(isolatedScope.$$watchers.length).toEqual(isolatedScopeWatchersCount - 4);
                        done();
                    });

                    describe('when new-pair button is clicked again', function () {

                        beforeEach(function (done) {
                            var btnElts = directiveElement.find('button');
                            if (btnElts.length == 1) {
                                angular.element(btnElts[0]).triggerHandler('click');
                                $scope.$digest();
                            }
                            done();
                        });

                        it('expect pair attribute selections to be cleared', function (done) {
                            expect(isolatedScope.misc.btnList[0].modalDataObj.mevSelected).toBeNull();
                            expect(isolatedScope.misc.btnList[0].modalDataObj.fieldOperatorSelected).toBeNull();
                            expect(isolatedScope.misc.btnList[0].modalDataObj.pairStartDateSelected).toBeNull();
                            expect(isolatedScope.misc.btnList[0].modalDataObj.pairEndDateSelected).toBeNull();
                            expect(isolatedScope.misc.btnList[0].modalDataObj.conflictingPairs).toBeNull();
                            expect(isolatedScope.misc.btnList[0].modalDataObj.isPairValid).toBeFalsy();
                            done();
                        });

                    });

                })

            });

        });

        describe('when currentTab is allMevs', function () {

            beforeEach(function () {
                var mevsList = [
                    {
                        id: 1,
                        name: "MEV1001",
                        plateNumber: "SGZ1001E",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                        status: 1,
                        baseLocation: {
                            id: 1,
                            name: "25 Kallang Avenue"
                        },
                        fieldOperators: [
                            {
                                id: 1,
                                name: "FO1"
                            },
                            {
                                id: 2,
                                name: "FO2"
                            }
                        ],
                        eht: {
                            id: 1,
                            name: 'EHT1001'
                        },
                        mileage: 21,
                        index: 0
                    },
                    {
                        id: 2,
                        name: "MEV1002",
                        plateNumber: "SGY1002E",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                        status: 1,
                        baseLocation: {
                            id: 2,
                            name: "24 Kallang Avenue"
                        },
                        fieldOperators: [
                            {
                                id: 1,
                                name: "FO1"
                            },
                            {
                                id: 2,
                                name: "FO2"
                            }
                        ],
                        eht: {
                            id: 1,
                            name: 'EHT1002'
                        },
                        mileage: 21,
                        index: 1
                    },
                    {
                        id: 3,
                        name: "MEV1003",
                        plateNumber: "SGX1003E",
                        imageUrl: null,
                        status: 0,
                        baseLocation: {
                            id: 2,
                            name: "24 Kallang Avenue"
                        },
                        fieldOperators: [],
                        eht: {},
                        mileage: 21,
                        index: 2
                    }
                ];
                $scope.data = {
                    title: '',
                    type: 'assets',
                    currentTab: 'allMevs',
                    list: mevsList
                };
                directiveElement = getCompiledElement($scope);
                isolatedScope = directiveElement.isolateScope();

                spyOn(isolatedScope, 'goToPage');

            });

            describe('when search is allowed on column', function () {

                var searchableColumnsCounter;

                beforeEach(function () {
                    searchableColumnsCounter = 0;
                    for (var i = 0, length = isolatedScope.misc.headerList.length; i < length; i++) {
                        if (isolatedScope.misc.headerList[i].hasSearch) {
                            searchableColumnsCounter++;
                        }
                    }
                });

                it('expect search icon to be displayed', function () {
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                    searchIconElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                    });
                });

                it('expect search input box to be hidden', function () {
                    var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                    expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    searchInputElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeTruthy();
                    });
                });

                describe('when search icon is clicked', function () {

                    var triggerAllSearchColumns = function () {
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        searchIconElements.forEach(function (elt, index) {
                            angular.element(elt).triggerHandler('click');
                        });
                    };

                    it('expect search icon to be hidden', function () {
                        triggerAllSearchColumns();
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                        searchIconElements.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(searchIconElements[0]).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect header name to be hidden', function () {
                        triggerAllSearchColumns();
                        var headerNameElementsWithSearch = [],
                            headerNameElementsWithSearchCounter = 0;
                        var headerNameElements = directiveElement[0].querySelectorAll('div.nonSearchColContainer span.lbl');
                        headerNameElements.forEach(function (elt, index) {
                            var previousElement = elt.previousElementSibling;
                            if (previousElement) {
                                headerNameElementsWithSearch.push(elt);
                                headerNameElementsWithSearchCounter++;
                            }
                        })
                        expect(headerNameElementsWithSearchCounter).toEqual(searchableColumnsCounter);
                        headerNameElementsWithSearch.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(elt).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect sorting icon to be hidden', function () {
                        triggerAllSearchColumns();
                        var sortIconElementsWithSearch = [],
                            sortIconElementsWithSearchCounter = 0,
                            previousElement, previousToPreviousElement;
                        var searchIconElementsWithSortCounter = 0,
                            nextElement, nextToNextElement;
                        var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                        sortIconElements.forEach(function (elt, index) {
                            previousElement = elt.previousElementSibling;
                            if (previousElement) {
                                previousToPreviousElement = previousElement.previousElementSibling;
                            }
                            if (previousToPreviousElement) {
                                sortIconElementsWithSearch.push(elt);
                                sortIconElementsWithSearchCounter++;
                            }
                        })
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        searchIconElements.forEach(function (elt, index) {
                            nextElement = elt.nextElementSibling;
                            if (nextElement) {
                                nextToNextElement = nextElement.nextElementSibling;
                            }
                            if (nextToNextElement) {
                                searchIconElementsWithSortCounter++;
                            }
                        })
                        expect(sortIconElementsWithSearchCounter).toEqual(searchIconElementsWithSortCounter);
                        sortIconElementsWithSearch.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(elt).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect search input box to be displayed', function () {
                        triggerAllSearchColumns();
                        var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                        expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                        searchInputElements.forEach(function (elt, index) {
                            expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                        });
                    });

                    it('expect search input box to have auto-focus', function () {
                        var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input[focus-on]');
                        expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    });

                    describe('when searchTerm is non-empty', function () {

                        it('expect displayed records to be filtered by searchTerm', function () {
                            var mevTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(mevTableRows.length).toEqual(3);

                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[1].searchTerm = '1001';
                            $scope.$digest();
                            mevTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(mevTableRows.length).toEqual(1);
                        });

                        describe('when search input is not focused', function () {

                            it('expect search input box to be displayed', function () {
                                var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                                angular.element(searchIconElements[0]).triggerHandler('click');

                                isolatedScope.misc.headerList[3].searchTerm = '1001';
                                $scope.$digest();
                                var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl input');
                                expect(searchInputElements.length).toEqual(1);

                                angular.element(searchIconElements[0]).triggerHandler('blur');
                                $scope.$digest();
                                searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl input');
                                expect(searchInputElements.length).toEqual(1);
                            });

                        });

                    });

                    describe('when searchTerm is empty', function () {

                        it('expect all records to be displayed', function () {
                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetBaseLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');

                            isolatedScope.misc.headerList[1].searchTerm = 'Kallang';
                            $scope.$digest();
                            var mevTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(mevTableRows.length).toEqual(3);

                            isolatedScope.misc.headerList[1].searchTerm = '';
                            $scope.$digest();
                            mevTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(mevTableRows.length).toEqual(3);
                        });

                        describe('when search input is not focused', function () {

                            beforeEach(function () {
                                // Triggering click event on search icon to auto-focus the search input box
                                var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                                angular.element(searchIconElement).triggerHandler('click');
                                $scope.$digest();
                                // Triggering the ng-blur event on search input element
                                var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl input');
                                angular.element(searchInputElement).triggerHandler('blur');
                                $scope.$digest();
                            });

                            it('expect search input box to be hidden', function () {
                                var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl input');
                                expect(angular.element(searchInputElement).hasClass('ng-hide')).toBeTruthy();
                            });

                            it('expect search icon to be displayed', function () {
                                var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                                var nonSearchColContainerElement = angular.element(searchIconElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                            it('expect header name to be displayed', function () {
                                var headerNameElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl span.lbl');
                                var nonSearchColContainerElement = angular.element(headerNameElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                            it('expect sorting icon to be displayed', function () {
                                var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl svg.icon-fill-arrow');
                                var nonSearchColContainerElement = angular.element(sortIconElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                        });

                    });

                    describe('when search is triggered on multiple columns', function () {

                        it('expect records to be filtered by all search terms', function () {
                            var mevTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(mevTableRows.length).toEqual(3);

                            // Set first search column - Name
                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[1].searchTerm = 'MEV1002';
                            $scope.$digest();

                            mevTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(mevTableRows.length).toEqual(1);

                            // Set second search column - Base Location
                            searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetBaseLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[3].searchTerm = '23 Kallang';
                            $scope.$digest();

                            mevTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(mevTableRows.length).toEqual(0);

                            // Clear second search term
                            isolatedScope.misc.headerList[3].searchTerm = '';
                            $scope.$digest();

                            mevTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(mevTableRows.length).toEqual(1);

                        });

                    });

                });

            });

            describe('when sorting is allowed on column', function () {

                it('expect default sorting column to be set to name and order to be ascending', function () {
                    expect(isolatedScope.misc.sortCol.colName).toEqual('name');
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                });

                it('expect records to be sorted in ascending order of name', function () {
                    var mevNameRows = directiveElement[0].querySelectorAll('div.tblColumn.assetNameLbl');
                    expect(angular.element(mevNameRows[0]).text()).toEqual('MEV1001');
                    expect(angular.element(mevNameRows[1]).text()).toEqual('MEV1002');
                    expect(angular.element(mevNameRows[2]).text()).toEqual('MEV1003');
                });

                describe('traversing through sortable columns list', function () {
                    var sortableColumnsCounter, sortableColumnsHeaders;
                    var initializeSortableColumnHeaders = function () {
                        var mevColumnHeaders = [
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.STATUS_LABEL',
                                class: 'assetStatusLbl',
                                attrName: 'status'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.NAME_LABEL',
                                class: 'assetNameLbl',
                                attrName: 'name'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MEV.PLATE_NUMBER_LABEL',
                                class: 'assetPlateNumberLbl',
                                attrName: 'plateNumber'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.BASE_LABEL',
                                class: 'assetBaseLbl',
                                attrName: 'baseLocation'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.ZONE_LABEL',
                                class: 'assetZoneLbl',
                                attrName: 'zone'
                            },
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: false,
                                lbl: 'ASSETS.PAIR.PAIR_LABEL',
                                class: 'assetPairLbl',
                                attrName: ''
                            },
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: false,
                                lbl: 'ASSETS.EHT.EHT_LABEL',
                                class: 'assetEhtLbl',
                                attrName: ''
                            },
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MEV.MILEAGE_LABEL',
                                class: 'assetMileageLbl',
                                attrName: 'mileage'
                            }
                        ];
                        sortableColumnsCounter = 0;
                        sortableColumnsHeaders = [];
                        for (var i = 0, length = mevColumnHeaders.length; i < length; i++) {
                            if (mevColumnHeaders[i].hasAscendingDescending) {
                                sortableColumnsCounter++;
                                sortableColumnsHeaders.push(mevColumnHeaders[i]);
                            }
                        }
                    }

                    initializeSortableColumnHeaders();

                    it('expect sorting icon to be displayed for sortable columns', function () {
                        var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                        expect(sortIconElements.length).toEqual(sortableColumnsCounter);
                    });

                    sortableColumnsHeaders.forEach(function (header, index) {

                        it('when sorting column is set to ' + header.attrName, function () {
                            // Clear default sorting settings
                            isolatedScope.misc.sortCol.colName = '';
                            isolatedScope.misc.sortCol.order = 0;

                            // Set sorting column to header.attrName
                            var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.' + header.class + ' svg.icon-fill-arrow');
                            angular.element(sortIconElement).triggerHandler('click');

                            // Expect sorting column to be set to header.attrName in ascending order
                            expect(isolatedScope.misc.sortCol.colName).toEqual(header.attrName);
                            expect(isolatedScope.misc.sortCol.order).toEqual(0);

                            // When current sorting order is ascending and sorting icon is clicked                            
                            // Sorting order already set to ascending
                            // Trigger click of sorting icon
                            angular.element(sortIconElement).triggerHandler('click');
                            // Expect sorting order to be set to descending
                            expect(isolatedScope.misc.sortCol.order).toEqual(1);
                            // Expect records to be sorted in descending order of header.attrName
                            var mevAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.assetNameLbl');
                            var orderedMevList = [];
                            for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                                orderedMevList.push({});
                                for (var key in isolatedScope.data.list[i]) {
                                    if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                        orderedMevList[i][key] = isolatedScope.data.list[i][key]
                                    }
                                }
                            }
                            orderedMevList = $filter('orderBy')(orderedMevList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                            for (var i = 0, j = 0, length = orderedMevList.length; i < length; i++, j++) {
                                expect(angular.element(mevAttrRows[j]).text()).toEqual(orderedMevList[i]['name']);
                            }

                            // When current sorting order is descending and sorting icon is clicked                            
                            // Sorting order already set to descending
                            // Trigger click of sorting icon
                            angular.element(sortIconElement).triggerHandler('click');
                            // Expect sorting order to be set to ascending
                            expect(isolatedScope.misc.sortCol.order).toEqual(0);
                            // Expect records to be sorted in ascending order of header.attrName
                            mevAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.assetNameLbl');
                            orderedMevList = [];
                            for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                                orderedMevList.push({});
                                for (var key in isolatedScope.data.list[i]) {
                                    if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                        orderedMevList[i][key] = isolatedScope.data.list[i][key]
                                    }
                                }
                            }
                            orderedMevList = $filter('orderBy')(orderedMevList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                            for (var i = 0, j = 0, length = orderedMevList.length; i < length; i++, j++) {
                                expect(angular.element(mevAttrRows[j]).text()).toEqual(orderedMevList[i]['name']);
                            }
                        });
                    });

                });

            });

            describe('when mev status is inactive', function () {

                it('expect red status icon to be displayed', function () {
                    var mevsList = [
                        {
                            id: 1,
                            name: "MEV1001",
                            plateNumber: "SGX1001E",
                            imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                            status: 3,
                            baseLocation: {
                                id: 2,
                                name: "25 Kallang Avenue"
                            },
                            fieldOperators: [
                                {
                                    id: 1,
                                    name: "FO1"
                                },
                                {
                                    id: 2,
                                    name: "FO2"
                                }
                            ],
                            eht: {
                                id: 1,
                                name: 'EHT1001'
                            },
                            mileage: 21,
                            index: 0
                        }
                    ]
                    $scope.data = {
                        title: '',
                        type: 'assets',
                        currentTab: 'allMevs',
                        list: mevsList
                    };
                    directiveElement = getCompiledElement($scope);

                    var mevInactiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.red'));
                    var mevActiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.green'));

                    expect(mevInactiveStatusElements.length).toEqual(1);
                    expect(mevActiveStatusElements.length).toEqual(0);
                });

            });

            describe('when mev status is active', function () {

                it('expect green status icon to be displayed', function () {
                    var mevsList = [
                        {
                            id: 1,
                            name: "MEV1001",
                            plateNumber: "SGX1001E",
                            imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                            status: 1,
                            baseLocation: {
                                id: 2,
                                name: "25 Kallang Avenue"
                            },
                            fieldOperators: [
                                {
                                    id: 1,
                                    name: "FO1"
                                },
                                {
                                    id: 2,
                                    name: "FO2"
                                }
                            ],
                            eht: {
                                id: 1,
                                name: 'EHT1001'
                            },
                            mileage: 21,
                            index: 0
                        }
                    ]
                    $scope.data = {
                        title: '',
                        type: 'assets',
                        currentTab: 'allMevs',
                        list: mevsList
                    };
                    directiveElement = getCompiledElement($scope);

                    var mevActiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.green'));
                    var mevInactiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.red'));

                    expect(mevActiveStatusElements.length).toEqual(1);
                    expect(mevInactiveStatusElements.length).toEqual(0);
                });

            });

            describe('when mev name is clicked', function () {

                it('expect mev details tab to be opened', function () {
                    var mevNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetNameLbl'));
                    if (mevNameLinks.length == 1) {
                        $(mevNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.mev_detail', undefined, undefined, isolatedScope.data.list[0].id, true);
                });

            });

            describe('when field operator name is clicked', function () {

                it('expect field operator details tab to be opened', function () {
                    var fieldOperatorNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetPairLbl span'));
                    if (fieldOperatorNameLinks.length == 1) {
                        $(fieldOperatorNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.fieldOperator_detail', undefined, undefined, isolatedScope.data.list[0].fieldOperators[0].id, true);
                });

            });

            describe('when eht name is clicked', function () {

                it('expect eht details tab to be opened', function () {
                    var ehtNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetEhtLbl span'));
                    if (ehtNameLinks.length == 1) {
                        $(ehtNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.eht_detail', undefined, undefined, isolatedScope.data.list[0].eht.id, true);
                });

            });

        });

        describe('when currentTab is allFieldOperators', function () {

            beforeEach(function () {
                var fieldOperatorsList = [
                    {
                        id: 1,
                        name: "FO 1",
                        loginStatus: true,
                        phoneNumber: "65-98765432",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                        mevs: [
                            {
                                id: 1,
                                name: "MEV1001",
                                plateNumber: "SGX1001E",
                                pairId: 1
                            }
                        ],
                        eht: {},
                        index: 0
                    },
                    {
                        id: 2,
                        name: "FO 2",
                        loginStatus: false,
                        phoneNumber: "65-98761234",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                        mevs: [
                            {
                                id: 2,
                                name: "MEV1002",
                                plateNumber: "SGX1002E",
                                pairId: 2
                            }
                        ],
                        eht: {},
                        index: 1
                    },
                    {
                        id: 3,
                        name: "FO 3",
                        loginStatus: null,
                        phoneNumber: null,
                        imageUrl: null,
                        mevs: [],
                        eht: {},
                        index: 2
                    }
                ];
                $scope.data = {
                    title: '',
                    type: 'assets',
                    currentTab: 'allFieldOperators',
                    list: fieldOperatorsList
                };
                directiveElement = getCompiledElement($scope);
                isolatedScope = directiveElement.isolateScope();

                spyOn(isolatedScope, 'goToPage');

            });

            describe('when search is allowed on column', function () {

                var searchableColumnsCounter;

                beforeEach(function () {
                    searchableColumnsCounter = 0;
                    for (var i = 0, length = isolatedScope.misc.headerList.length; i < length; i++) {
                        if (isolatedScope.misc.headerList[i].hasSearch) {
                            searchableColumnsCounter++;
                        }
                    }
                });

                it('expect search icon to be displayed', function () {
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                    searchIconElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                    });
                });

                it('expect search input box to be hidden', function () {
                    var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                    expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    searchInputElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeTruthy();
                    });
                });

                describe('when search icon is clicked', function () {

                    var triggerAllSearchColumns = function () {
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        searchIconElements.forEach(function (elt, index) {
                            angular.element(elt).triggerHandler('click');
                        });
                    };

                    it('expect search icon to be hidden', function () {
                        triggerAllSearchColumns();
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                        searchIconElements.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(searchIconElements[0]).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect header name to be hidden', function () {
                        triggerAllSearchColumns();
                        var headerNameElementsWithSearch = [],
                            headerNameElementsWithSearchCounter = 0;
                        var headerNameElements = directiveElement[0].querySelectorAll('div.nonSearchColContainer span.lbl');
                        headerNameElements.forEach(function (elt, index) {
                            var previousElement = elt.previousElementSibling;
                            if (previousElement) {
                                headerNameElementsWithSearch.push(elt);
                                headerNameElementsWithSearchCounter++;
                            }
                        })
                        expect(headerNameElementsWithSearchCounter).toEqual(searchableColumnsCounter);
                        headerNameElementsWithSearch.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(elt).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect sorting icon to be hidden', function () {
                        triggerAllSearchColumns();
                        var sortIconElementsWithSearch = [],
                            sortIconElementsWithSearchCounter = 0,
                            previousElement, previousToPreviousElement;
                        var searchIconElementsWithSortCounter = 0,
                            nextElement, nextToNextElement;
                        var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                        sortIconElements.forEach(function (elt, index) {
                            previousElement = elt.previousElementSibling;
                            if (previousElement) {
                                previousToPreviousElement = previousElement.previousElementSibling;
                            }
                            if (previousToPreviousElement) {
                                sortIconElementsWithSearch.push(elt);
                                sortIconElementsWithSearchCounter++;
                            }
                        })
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        searchIconElements.forEach(function (elt, index) {
                            nextElement = elt.nextElementSibling;
                            if (nextElement) {
                                nextToNextElement = nextElement.nextElementSibling;
                            }
                            if (nextToNextElement) {
                                searchIconElementsWithSortCounter++;
                            }
                        })
                        expect(sortIconElementsWithSearchCounter).toEqual(searchIconElementsWithSortCounter);
                        sortIconElementsWithSearch.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(elt).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect search input box to be displayed', function () {
                        triggerAllSearchColumns();
                        var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                        expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                        searchInputElements.forEach(function (elt, index) {
                            expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                        });
                    });

                    it('expect search input box to have auto-focus', function () {
                        var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input[focus-on]');
                        expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    });

                    describe('when searchTerm is non-empty', function () {

                        it('expect displayed records to be filtered by searchTerm', function () {
                            var fieldOperatorTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(fieldOperatorTableRows.length).toEqual(3);

                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[1].searchTerm = 'FO 1';
                            $scope.$digest();
                            fieldOperatorTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(fieldOperatorTableRows.length).toEqual(1);
                        });

                        describe('when search input is not focused', function () {

                            it('expect search input box to be displayed', function () {
                                var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                                angular.element(searchIconElements[0]).triggerHandler('click');

                                isolatedScope.misc.headerList[1].searchTerm = 'FO 1';
                                $scope.$digest();
                                var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl input');
                                expect(searchInputElements.length).toEqual(1);

                                angular.element(searchIconElements[0]).triggerHandler('blur');
                                $scope.$digest();
                                searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl input');
                                expect(searchInputElements.length).toEqual(1);
                            });

                        });

                    });

                    describe('when searchTerm is empty', function () {

                        it('expect all records to be displayed', function () {
                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');

                            isolatedScope.misc.headerList[1].searchTerm = 'FO 1';
                            $scope.$digest();
                            var fieldOperatorTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(fieldOperatorTableRows.length).toEqual(1);

                            isolatedScope.misc.headerList[1].searchTerm = '';
                            $scope.$digest();
                            fieldOperatorTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(fieldOperatorTableRows.length).toEqual(3);
                        });

                        describe('when search input is not focused', function () {

                            beforeEach(function () {
                                // Triggering click event on search icon to auto-focus the search input box
                                var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                                angular.element(searchIconElement).triggerHandler('click');
                                $scope.$digest();
                                // Triggering the ng-blur event on search input element
                                var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl input');
                                angular.element(searchInputElement).triggerHandler('blur');
                                $scope.$digest();
                            });

                            it('expect search input box to be hidden', function () {
                                var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl input');
                                expect(angular.element(searchInputElement).hasClass('ng-hide')).toBeTruthy();
                            });

                            it('expect search icon to be displayed', function () {
                                var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                                var nonSearchColContainerElement = angular.element(searchIconElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                            it('expect header name to be displayed', function () {
                                var headerNameElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl span.lbl');
                                var nonSearchColContainerElement = angular.element(headerNameElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                            it('expect sorting icon to be displayed', function () {
                                var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl svg.icon-fill-arrow');
                                var nonSearchColContainerElement = angular.element(sortIconElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                        });

                    });

                    describe('when search is triggered on multiple columns', function () {

                        it('expect records to be filtered by all search terms', function () {
                            var fieldOperatorTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(fieldOperatorTableRows.length).toEqual(3);

                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[1].searchTerm = 'FO 1';
                            searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetPairLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[2].searchTerm = 'W1';
                            $scope.$digest();

                            fieldOperatorTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(fieldOperatorTableRows.length).toEqual(0);

                        });

                    });

                });

            });

            describe('when sorting is allowed on column', function () {

                it('expect default sorting column to be set to name and order to be ascending', function () {
                    expect(isolatedScope.misc.sortCol.colName).toEqual('name');
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                });

                it('expect records to be sorted in ascending order of name', function () {
                    var mevNameRows = directiveElement[0].querySelectorAll('div.tblColumn.assetNameLbl');
                    expect(angular.element(mevNameRows[0]).text()).toEqual('FO 1');
                    expect(angular.element(mevNameRows[1]).text()).toEqual('FO 2');
                    expect(angular.element(mevNameRows[2]).text()).toEqual('FO 3');
                });

                describe('traversing through sortable columns list', function () {
                    var sortableColumnsCounter, sortableColumnsHeaders;
                    var initializeSortableColumnHeaders = function () {
                        var fieldOperatorColumnHeaders = [
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.STATUS_LABEL',
                                class: 'assetStatusLbl',
                                attrName: 'status'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.NAME_LABEL',
                                class: 'assetNameLbl',
                                attrName: 'name'
                            },
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: false,
                                lbl: 'ASSETS.PAIR.PAIR_LABEL',
                                class: 'assetPairLbl',
                                attrName: ''
                            }
                        ];
                        sortableColumnsCounter = 0;
                        sortableColumnsHeaders = [];
                        for (var i = 0, length = fieldOperatorColumnHeaders.length; i < length; i++) {
                            if (fieldOperatorColumnHeaders[i].hasAscendingDescending) {
                                sortableColumnsCounter++;
                                sortableColumnsHeaders.push(fieldOperatorColumnHeaders[i]);
                            }
                        }
                    }

                    initializeSortableColumnHeaders();

                    it('expect sorting icon to be displayed for sortable columns', function () {
                        var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                        expect(sortIconElements.length).toEqual(sortableColumnsCounter);
                    });

                    sortableColumnsHeaders.forEach(function (header, index) {

                        it('when sorting column is set to ' + header.attrName, function () {
                            // Clear default sorting settings
                            isolatedScope.misc.sortCol.colName = '';
                            isolatedScope.misc.sortCol.order = 0;

                            // Set sorting column to header.attrName
                            var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.' + header.class + ' svg.icon-fill-arrow');
                            angular.element(sortIconElement).triggerHandler('click');

                            // Expect sorting column to be set to header.attrName in ascending order
                            expect(isolatedScope.misc.sortCol.colName).toEqual(header.attrName);
                            expect(isolatedScope.misc.sortCol.order).toEqual(0);

                            // When current sorting order is ascending and sorting icon is clicked                            
                            // Sorting order already set to ascending
                            // Trigger click of sorting icon
                            angular.element(sortIconElement).triggerHandler('click');
                            // Expect sorting order to be set to descending
                            expect(isolatedScope.misc.sortCol.order).toEqual(1);
                            // Expect records to be sorted in descending order of header.attrName
                            var fieldOperatorAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.assetNameLbl');
                            var orderedFieldOperatorList = [];
                            for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                                orderedFieldOperatorList.push({});
                                for (var key in isolatedScope.data.list[i]) {
                                    if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                        orderedFieldOperatorList[i][key] = isolatedScope.data.list[i][key]
                                    }
                                }
                            }
                            orderedFieldOperatorList = $filter('orderBy')(orderedFieldOperatorList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                            for (var i = 0, j = 0, length = orderedFieldOperatorList.length; i < length; i++, j++) {
                                expect(angular.element(fieldOperatorAttrRows[j]).text()).toEqual(orderedFieldOperatorList[i]['name']);
                            }

                            // When current sorting order is descending and sorting icon is clicked                            
                            // Sorting order already set to descending
                            // Trigger click of sorting icon
                            angular.element(sortIconElement).triggerHandler('click');
                            // Expect sorting order to be set to ascending
                            expect(isolatedScope.misc.sortCol.order).toEqual(0);
                            // Expect records to be sorted in ascending order of header.attrName
                            fieldOperatorAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.assetNameLbl');
                            orderedFieldOperatorList = [];
                            for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                                orderedFieldOperatorList.push({});
                                for (var key in isolatedScope.data.list[i]) {
                                    if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                        orderedFieldOperatorList[i][key] = isolatedScope.data.list[i][key]
                                    }
                                }
                            }
                            orderedFieldOperatorList = $filter('orderBy')(orderedFieldOperatorList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                            for (var i = 0, j = 0, length = orderedFieldOperatorList.length; i < length; i++, j++) {
                                expect(angular.element(fieldOperatorAttrRows[j]).text()).toEqual(orderedFieldOperatorList[i]['name']);
                            }
                        });
                    });

                });

            });

            describe('when field operator status is inactive', function () {

                it('expect red status icon to be displayed', function () {
                    var mevsList = [
                        {
                            id: 1,
                            name: "MEV1001",
                            plateNumber: "SGX1001E",
                            imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                            status: 3,
                            baseLocation: {
                                id: 2,
                                name: "25 Kallang Avenue"
                            },
                            fieldOperators: [
                                {
                                    id: 1,
                                    name: "FO1"
                                },
                                {
                                    id: 2,
                                    name: "FO2"
                                }
                            ],
                            eht: {
                                id: 1,
                                name: 'EHT1001'
                            },
                            mileage: 21,
                            index: 0
                        }
                    ]
                    $scope.data = {
                        title: '',
                        type: 'assets',
                        currentTab: 'allMevs',
                        list: mevsList
                    };
                    directiveElement = getCompiledElement($scope);

                    var mevInactiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.red'));
                    var mevActiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.green'));

                    expect(mevInactiveStatusElements.length).toEqual(1);
                    expect(mevActiveStatusElements.length).toEqual(0);
                });

            });

            describe('when field operator status is active', function () {

                it('expect green status icon to be displayed', function () {
                    var mevsList = [
                        {
                            id: 1,
                            name: "MEV1001",
                            plateNumber: "SGX1001E",
                            imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                            status: 1,
                            baseLocation: {
                                id: 2,
                                name: "25 Kallang Avenue"
                            },
                            fieldOperators: [
                                {
                                    id: 1,
                                    name: "FO1"
                                },
                                {
                                    id: 2,
                                    name: "FO2"
                                }
                            ],
                            eht: {
                                id: 1,
                                name: 'EHT1001'
                            },
                            mileage: 21,
                            index: 0
                        }
                    ]
                    $scope.data = {
                        title: '',
                        type: 'assets',
                        currentTab: 'allMevs',
                        list: mevsList
                    };
                    directiveElement = getCompiledElement($scope);

                    var mevActiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.green'));
                    var mevInactiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.red'));

                    expect(mevActiveStatusElements.length).toEqual(1);
                    expect(mevInactiveStatusElements.length).toEqual(0);
                });

            });

            describe('when field operator name is clicked', function () {

                it('expect field operator details tab to be opened', function () {
                    var fieldOperatorNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetNameLbl'));
                    if (fieldOperatorNameLinks.length == 1) {
                        $(fieldOperatorNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.fieldOperator_detail', undefined, undefined, isolatedScope.data.list[0].id, true);
                });

            });

            describe('when mev name is clicked', function () {

                it('expect mev details tab to be opened', function () {
                    var mevNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetPairLbl span'));
                    if (mevNameLinks.length == 1) {
                        $(mevNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.mev_detail', undefined, undefined, isolatedScope.data.list[0].id, true);
                });

            });

        });

        describe('when currentTab is allEhts', function () {

            beforeEach(function () {
                var ehtsList = [
                    {
                        id: 1,
                        name: "EHT1001",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                        status: true,
                        baseLocation: {
                            id: 1,
                            name: '25 Kallang Avenue'
                        },
                        mev: {
                            id: 1,
                            name: "MEV1001"
                        },
                        index: 0
                    },
                    {
                        id: 2,
                        name: "EHT1002",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                        status: false,
                        baseLocation: {
                            id: 1,
                            name: '25 Kallang Avenue'
                        },
                        mev: {
                            id: 2,
                            name: "MEV1002"
                        },
                        index: 1
                    },
                    {
                        id: 3,
                        name: "EHT1003",
                        imageUrl: null,
                        status: null,
                        baseLocation: {
                            id: 2,
                            name: '24 Kallang Avenue'
                        },
                        mev: {},
                        index: 2
                    }
                ];
                $scope.data = {
                    title: '',
                    type: 'assets',
                    currentTab: 'allEhts',
                    list: ehtsList
                };
                directiveElement = getCompiledElement($scope);
                isolatedScope = directiveElement.isolateScope();

                spyOn(isolatedScope, 'goToPage');

            });

            describe('when search is allowed on column', function () {

                var searchableColumnsCounter;

                beforeEach(function () {
                    searchableColumnsCounter = 0;
                    for (var i = 0, length = isolatedScope.misc.headerList.length; i < length; i++) {
                        if (isolatedScope.misc.headerList[i].hasSearch) {
                            searchableColumnsCounter++;
                        }
                    }
                });

                it('expect search icon to be displayed', function () {
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                    searchIconElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                    });
                });

                it('expect search input box to be hidden', function () {
                    var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                    expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    searchInputElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeTruthy();
                    });
                });

                describe('when search icon is clicked', function () {

                    var triggerAllSearchColumns = function () {
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        searchIconElements.forEach(function (elt, index) {
                            angular.element(elt).triggerHandler('click');
                        });
                    };

                    it('expect search icon to be hidden', function () {
                        triggerAllSearchColumns();
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                        searchIconElements.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(searchIconElements[0]).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect header name to be hidden', function () {
                        triggerAllSearchColumns();
                        var headerNameElementsWithSearch = [],
                            headerNameElementsWithSearchCounter = 0;
                        var headerNameElements = directiveElement[0].querySelectorAll('div.nonSearchColContainer span.lbl');
                        headerNameElements.forEach(function (elt, index) {
                            var previousElement = elt.previousElementSibling;
                            if (previousElement) {
                                headerNameElementsWithSearch.push(elt);
                                headerNameElementsWithSearchCounter++;
                            }
                        })
                        expect(headerNameElementsWithSearchCounter).toEqual(searchableColumnsCounter);
                        headerNameElementsWithSearch.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(elt).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect sorting icon to be hidden', function () {
                        triggerAllSearchColumns();
                        var sortIconElementsWithSearch = [],
                            sortIconElementsWithSearchCounter = 0,
                            previousElement, previousToPreviousElement;
                        var searchIconElementsWithSortCounter = 0,
                            nextElement, nextToNextElement;
                        var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                        sortIconElements.forEach(function (elt, index) {
                            previousElement = elt.previousElementSibling;
                            if (previousElement) {
                                previousToPreviousElement = previousElement.previousElementSibling;
                            }
                            if (previousToPreviousElement) {
                                sortIconElementsWithSearch.push(elt);
                                sortIconElementsWithSearchCounter++;
                            }
                        })
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        searchIconElements.forEach(function (elt, index) {
                            nextElement = elt.nextElementSibling;
                            if (nextElement) {
                                nextToNextElement = nextElement.nextElementSibling;
                            }
                            if (nextToNextElement) {
                                searchIconElementsWithSortCounter++;
                            }
                        })
                        expect(sortIconElementsWithSearchCounter).toEqual(searchIconElementsWithSortCounter);
                        sortIconElementsWithSearch.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(elt).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect search input box to be displayed', function () {
                        triggerAllSearchColumns();
                        var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                        expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                        searchInputElements.forEach(function (elt, index) {
                            expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                        });
                    });

                    it('expect search input box to have auto-focus', function () {
                        var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input[focus-on]');
                        expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    });

                    describe('when searchTerm is non-empty', function () {

                        it('expect displayed records to be filtered by searchTerm', function () {
                            var ehtTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(ehtTableRows.length).toEqual(3);

                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[1].searchTerm = 'EHT1001';
                            $scope.$digest();
                            ehtTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(ehtTableRows.length).toEqual(1);
                        });

                        describe('when search input is not focused', function () {

                            it('expect search input box to be displayed', function () {
                                var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                                angular.element(searchIconElements[0]).triggerHandler('click');

                                isolatedScope.misc.headerList[1].searchTerm = 'EHT1001';
                                $scope.$digest();
                                var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl input');
                                expect(searchInputElements.length).toEqual(1);

                                angular.element(searchIconElements[0]).triggerHandler('blur');
                                $scope.$digest();
                                searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl input');
                                expect(searchInputElements.length).toEqual(1);
                            });

                        });

                    });

                    describe('when searchTerm is empty', function () {

                        it('expect all records to be displayed', function () {
                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');

                            isolatedScope.misc.headerList[1].searchTerm = 'EHT1001';
                            $scope.$digest();
                            var ehtTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(ehtTableRows.length).toEqual(1);

                            isolatedScope.misc.headerList[1].searchTerm = '';
                            $scope.$digest();
                            ehtTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(ehtTableRows.length).toEqual(3);
                        });

                        describe('when search input is not focused', function () {

                            beforeEach(function () {
                                // Triggering click event on search icon to auto-focus the search input box
                                var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                                angular.element(searchIconElement).triggerHandler('click');
                                $scope.$digest();
                                // Triggering the ng-blur event on search input element
                                var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl input');
                                angular.element(searchInputElement).triggerHandler('blur');
                                $scope.$digest();
                            });

                            it('expect search input box to be hidden', function () {
                                var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl input');
                                expect(angular.element(searchInputElement).hasClass('ng-hide')).toBeTruthy();
                            });

                            it('expect search icon to be displayed', function () {
                                var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                                var nonSearchColContainerElement = angular.element(searchIconElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                            it('expect header name to be displayed', function () {
                                var headerNameElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl span.lbl');
                                var nonSearchColContainerElement = angular.element(headerNameElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                            it('expect sorting icon to be displayed', function () {
                                var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetNameLbl svg.icon-fill-arrow');
                                var nonSearchColContainerElement = angular.element(sortIconElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                        });

                    });

                    describe('when search is triggered on multiple columns', function () {

                        it('expect records to be filtered by all search terms', function () {
                            var ehtTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(ehtTableRows.length).toEqual(3);

                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetBaseLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[2].searchTerm = '25 Kallang';
                            $scope.$digest();

                            ehtTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(ehtTableRows.length).toEqual(3);

                            searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[1].searchTerm = 'EHT1002';
                            $scope.$digest();

                            ehtTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(ehtTableRows.length).toEqual(1);
                        });

                    });

                });

            });

            describe('when sorting is allowed on column', function () {

                it('expect default sorting column to be set to name and order to be ascending', function () {
                    expect(isolatedScope.misc.sortCol.colName).toEqual('name');
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                });

                it('expect records to be sorted in ascending order of name', function () {
                    var mevNameRows = directiveElement[0].querySelectorAll('div.tblColumn.assetNameLbl');
                    expect(angular.element(mevNameRows[0]).text()).toEqual('EHT1001');
                    expect(angular.element(mevNameRows[1]).text()).toEqual('EHT1002');
                    expect(angular.element(mevNameRows[2]).text()).toEqual('EHT1003');
                });

                describe('traversing through sortable columns list', function () {
                    var sortableColumnsCounter, sortableColumnsHeaders;
                    var initializeSortableColumnHeaders = function () {
                        var ehtColumnHeaders = [
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.STATUS_LABEL',
                                class: 'assetStatusLbl',
                                attrName: 'status'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.NAME_LABEL',
                                class: 'assetNameLbl',
                                attrName: 'name'
                            },
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: false,
                                lbl: 'ASSETS.MEV.MEV_LABEL',
                                class: 'assetMevLbl',
                                attrName: ''
                            }
                        ];
                        sortableColumnsCounter = 0;
                        sortableColumnsHeaders = [];
                        for (var i = 0, length = ehtColumnHeaders.length; i < length; i++) {
                            if (ehtColumnHeaders[i].hasAscendingDescending) {
                                sortableColumnsCounter++;
                                sortableColumnsHeaders.push(ehtColumnHeaders[i]);
                            }
                        }
                    }

                    initializeSortableColumnHeaders();

                    it('expect sorting icon to be displayed for sortable columns', function () {
                        var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                        expect(sortIconElements.length).toEqual(sortableColumnsCounter);
                    });
                    console.log(sortableColumnsHeaders);

                    sortableColumnsHeaders.forEach(function (header, index) {

                        it('when sorting column is set to ' + header.attrName, function () {
                            // Clear default sorting settings
                            isolatedScope.misc.sortCol.colName = '';
                            isolatedScope.misc.sortCol.order = 0;

                            // Set sorting column to header.attrName
                            var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.' + header.class + ' svg.icon-fill-arrow');
                            angular.element(sortIconElement).triggerHandler('click');

                            // Expect sorting column to be set to header.attrName in ascending order
                            expect(isolatedScope.misc.sortCol.colName).toEqual(header.attrName);
                            expect(isolatedScope.misc.sortCol.order).toEqual(0);

                            // When current sorting order is ascending and sorting icon is clicked                            
                            // Sorting order already set to ascending
                            // Trigger click of sorting icon
                            angular.element(sortIconElement).triggerHandler('click');
                            // Expect sorting order to be set to descending
                            expect(isolatedScope.misc.sortCol.order).toEqual(1);
                            // Expect records to be sorted in descending order of header.attrName
                            var ehtAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.assetNameLbl');
                            var orderedEhtList = [];
                            for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                                orderedEhtList.push({});
                                for (var key in isolatedScope.data.list[i]) {
                                    if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                        orderedEhtList[i][key] = isolatedScope.data.list[i][key]
                                    }
                                }
                            }
                            orderedEhtList = $filter('orderBy')(orderedEhtList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                            for (var i = 0, j = 0, length = orderedEhtList.length; i < length; i++, j++) {
                                expect(angular.element(ehtAttrRows[j]).text()).toEqual(orderedEhtList[i]['name']);
                            }

                            // When current sorting order is descending and sorting icon is clicked                            
                            // Sorting order already set to descending
                            // Trigger click of sorting icon
                            angular.element(sortIconElement).triggerHandler('click');
                            // Expect sorting order to be set to ascending
                            expect(isolatedScope.misc.sortCol.order).toEqual(0);
                            // Expect records to be sorted in ascending order of header.attrName
                            ehtAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.assetNameLbl');
                            orderedEhtList = [];
                            for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                                orderedEhtList.push({});
                                for (var key in isolatedScope.data.list[i]) {
                                    if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                        orderedEhtList[i][key] = isolatedScope.data.list[i][key]
                                    }
                                }
                            }
                            orderedEhtList = $filter('orderBy')(orderedEhtList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                            for (var i = 0, j = 0, length = orderedEhtList.length; i < length; i++, j++) {
                                expect(angular.element(ehtAttrRows[j]).text()).toEqual(orderedEhtList[i]['name']);
                            }
                        });
                    });

                });

            });

            describe('when eht status is inactive', function () {

                it('expect red status icon to be displayed', function () {
                    var mevsList = [
                        {
                            id: 1,
                            name: "MEV1001",
                            plateNumber: "SGX1001E",
                            imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                            status: 3,
                            baseLocation: {
                                id: 2,
                                name: "25 Kallang Avenue"
                            },
                            fieldOperators: [
                                {
                                    id: 1,
                                    name: "FO1"
                                },
                                {
                                    id: 2,
                                    name: "FO2"
                                }
                            ],
                            eht: {
                                id: 1,
                                name: 'EHT1001'
                            },
                            mileage: 21,
                            index: 0
                        }
                    ]
                    $scope.data = {
                        title: '',
                        type: 'assets',
                        currentTab: 'allMevs',
                        list: mevsList
                    };
                    directiveElement = getCompiledElement($scope);

                    var mevInactiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.red'));
                    var mevActiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.green'));

                    expect(mevInactiveStatusElements.length).toEqual(1);
                    expect(mevActiveStatusElements.length).toEqual(0);
                });

            });

            describe('when eht status is active', function () {

                it('expect green status icon to be displayed', function () {
                    var mevsList = [
                        {
                            id: 1,
                            name: "MEV1001",
                            plateNumber: "SGX1001E",
                            imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                            status: 1,
                            baseLocation: {
                                id: 2,
                                name: "25 Kallang Avenue"
                            },
                            fieldOperators: [
                                {
                                    id: 1,
                                    name: "FO1"
                                },
                                {
                                    id: 2,
                                    name: "FO2"
                                }
                            ],
                            eht: {
                                id: 1,
                                name: 'EHT1001'
                            },
                            mileage: 21,
                            index: 0
                        }
                    ]
                    $scope.data = {
                        title: '',
                        type: 'assets',
                        currentTab: 'allMevs',
                        list: mevsList
                    };
                    directiveElement = getCompiledElement($scope);

                    var mevActiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.green'));
                    var mevInactiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.red'));

                    expect(mevActiveStatusElements.length).toEqual(1);
                    expect(mevInactiveStatusElements.length).toEqual(0);
                });

            });

            describe('when eht name is clicked', function () {

                it('expect eht details tab to be opened', function () {
                    var ehtNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetNameLbl'));
                    if (ehtNameLinks.length == 1) {
                        $(ehtNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.eht_detail', undefined, undefined, isolatedScope.data.list[0].id, true);
                });

            });

            describe('when mev name is clicked', function () {

                it('expect mev details tab to be opened', function () {
                    var mevNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetMevLbl span'));
                    if (mevNameLinks.length == 1) {
                        $(mevNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.mev_detail', undefined, undefined, isolatedScope.data.list[0].id, true);
                });

            });

        });

        describe('when currentTab is allPairs', function () {

            beforeEach(function () {
                var pairsList = [
                    {
                        id: 1,
                        status: true,
                        mev: {
                            id: 1,
                            name: "MEV1001"
                        },
                        fieldOperator: {
                            id: 1,
                            name: "FO 1"
                        },
                        eht: {
                            id: 1,
                            name: "EHT1001"
                        },
                        startDate: "2016-11-22",
                        endDate: null,
                        index: 0
                    },
                    {
                        id: 2,
                        status: false,
                        mev: {
                            id: 2,
                            name: "MEV1002"
                        },
                        fieldOperator: {
                            id: 2,
                            name: "FO 2"
                        },
                        eht: {
                            id: null,
                            name: null
                        },
                        startDate: "2016-11-22",
                        endDate: "2016-11-22",
                        index: 1
                    }
                ];
                $scope.data = {
                    title: '',
                    type: 'assets',
                    currentTab: 'allPairs',
                    list: pairsList
                };
                directiveElement = getCompiledElement($scope);
                isolatedScope = directiveElement.isolateScope();

                spyOn(isolatedScope, 'goToPage');

            });

            describe('when search is allowed on column', function () {

                var searchableColumnsCounter;

                beforeEach(function () {
                    searchableColumnsCounter = 0;
                    for (var i = 0, length = isolatedScope.misc.headerList.length; i < length; i++) {
                        if (isolatedScope.misc.headerList[i].hasSearch) {
                            searchableColumnsCounter++;
                        }
                    }
                });

                it('expect search icon to be displayed', function () {
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                    searchIconElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                    });
                });

                it('expect search input box to be hidden', function () {
                    var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                    expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    searchInputElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeTruthy();
                    });
                });

                describe('when search icon is clicked', function () {

                    var triggerAllSearchColumns = function () {
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        searchIconElements.forEach(function (elt, index) {
                            angular.element(elt).triggerHandler('click');
                        });
                    };

                    it('expect search icon to be hidden', function () {
                        triggerAllSearchColumns();
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                        searchIconElements.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(searchIconElements[0]).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect header name to be hidden', function () {
                        triggerAllSearchColumns();
                        var headerNameElementsWithSearch = [],
                            headerNameElementsWithSearchCounter = 0;
                        var headerNameElements = directiveElement[0].querySelectorAll('div.nonSearchColContainer span.lbl');
                        headerNameElements.forEach(function (elt, index) {
                            var previousElement = elt.previousElementSibling;
                            if (previousElement) {
                                headerNameElementsWithSearch.push(elt);
                                headerNameElementsWithSearchCounter++;
                            }
                        })
                        expect(headerNameElementsWithSearchCounter).toEqual(searchableColumnsCounter);
                        headerNameElementsWithSearch.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(elt).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect sorting icon to be hidden', function () {
                        triggerAllSearchColumns();
                        var sortIconElementsWithSearch = [],
                            sortIconElementsWithSearchCounter = 0,
                            previousElement, previousToPreviousElement;
                        var searchIconElementsWithSortCounter = 0,
                            nextElement, nextToNextElement;
                        var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                        sortIconElements.forEach(function (elt, index) {
                            previousElement = elt.previousElementSibling;
                            if (previousElement) {
                                previousToPreviousElement = previousElement.previousElementSibling;
                            }
                            if (previousToPreviousElement) {
                                sortIconElementsWithSearch.push(elt);
                                sortIconElementsWithSearchCounter++;
                            }
                        })
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                        searchIconElements.forEach(function (elt, index) {
                            nextElement = elt.nextElementSibling;
                            if (nextElement) {
                                nextToNextElement = nextElement.nextElementSibling;
                            }
                            if (nextToNextElement) {
                                searchIconElementsWithSortCounter++;
                            }
                        })
                        expect(sortIconElementsWithSearchCounter).toEqual(searchIconElementsWithSortCounter);
                        sortIconElementsWithSearch.forEach(function (elt, index) {
                            var nonSearchColContainerElement = angular.element(elt).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                        });
                    });

                    it('expect search input box to be displayed', function () {
                        triggerAllSearchColumns();
                        var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                        expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                        searchInputElements.forEach(function (elt, index) {
                            expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                        });
                    });

                    it('expect search input box to have auto-focus', function () {
                        var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input[focus-on]');
                        expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    });

                    describe('when searchTerm is non-empty', function () {

                        it('expect displayed records to be filtered by searchTerm', function () {
                            var pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(2);

                            // Search by MEV column
                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetMevLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[1].searchTerm = 'MEV1001';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(1);

                            // Clear the existing search query
                            isolatedScope.misc.headerList[1].searchTerm = '';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(2);

                            // Search by Field Operator column
                            searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetFieldOperatorLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[2].searchTerm = 'FO 1';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(1);
                        });

                        describe('when search input is not focused', function () {

                            it('expect search input box to be displayed', function () {
                                var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetFieldOperatorLbl svg.icon-magnifying-glass');
                                angular.element(searchIconElements[0]).triggerHandler('click');

                                isolatedScope.misc.headerList[3].searchTerm = 'FO 1';
                                $scope.$digest();
                                var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetFieldOperatorLbl input');
                                expect(searchInputElements.length).toEqual(1);

                                angular.element(searchIconElements[0]).triggerHandler('blur');
                                $scope.$digest();
                                searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetFieldOperatorLbl input');
                                expect(searchInputElements.length).toEqual(1);
                            });

                        });

                    });

                    describe('when searchTerm is empty', function () {

                        it('expect all records to be displayed', function () {
                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetEhtLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[3].searchTerm = 'EHT1001';
                            $scope.$digest();

                            var pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(1);

                            isolatedScope.misc.headerList[3].searchTerm = '';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(2);
                        });

                        describe('when search input is not focused', function () {

                            beforeEach(function () {
                                // Triggering click event on search icon to auto-focus the search input box
                                var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetMevLbl svg.icon-magnifying-glass');
                                angular.element(searchIconElement).triggerHandler('click');
                                $scope.$digest();
                                // Triggering the ng-blur event on search input element
                                var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetMevLbl input');
                                angular.element(searchInputElement).triggerHandler('blur');
                                $scope.$digest();
                            });

                            it('expect search input box to be hidden', function () {
                                var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetMevLbl input');
                                expect(angular.element(searchInputElement).hasClass('ng-hide')).toBeTruthy();
                            });

                            it('expect search icon to be displayed', function () {
                                var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetMevLbl svg.icon-magnifying-glass');
                                var nonSearchColContainerElement = angular.element(searchIconElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                            it('expect header name to be displayed', function () {
                                var headerNameElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetMevLbl span.lbl');
                                var nonSearchColContainerElement = angular.element(headerNameElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                            it('expect sorting icon to be displayed', function () {
                                var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.assetMevLbl svg.icon-fill-arrow');
                                var nonSearchColContainerElement = angular.element(sortIconElement).parent();
                                expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                            });

                        });

                    });

                    describe('when search is triggered on multiple columns', function () {

                        it('expect records to be filtered by all search terms', function () {
                            var pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(2);

                            // Set first search column - MEV
                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetMevLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[1].searchTerm = 'MEV1001';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(1);

                            // Set second search column - Field Operator
                            searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetFieldOperatorLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[2].searchTerm = 'FO 3';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(0);

                            // Clear the second search column
                            isolatedScope.misc.headerList[2].searchTerm = '';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(1);

                            // Set second search column - EHT
                            searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetEhtLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[3].searchTerm = 'EHT1002';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(0);

                            // Clear the second search column
                            isolatedScope.misc.headerList[3].searchTerm = '';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(1);

                            // Update first search column - MEV
                            searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.assetMevLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');
                            isolatedScope.misc.headerList[1].searchTerm = 'MEV1003';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(0);

                            // Clear the second search column
                            isolatedScope.misc.headerList[1].searchTerm = '';
                            $scope.$digest();

                            pairTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                            expect(pairTableRows.length).toEqual(2);
                        });

                    });

                });

            });

            describe('when sorting is allowed on column', function () {

                it('expect default sorting column to be set to name and order to be ascending', function () {
                    expect(isolatedScope.misc.sortCol.colName).toEqual('mevName');
                    expect(isolatedScope.misc.sortCol.order).toEqual(0);
                });

                it('expect records to be sorted in ascending order of name', function () {
                    var pairMevValRows = directiveElement[0].querySelectorAll('div.tblColumn.assetMevLbl');
                    expect(angular.element(pairMevValRows[0]).text()).toEqual('MEV1001');
                    expect(angular.element(pairMevValRows[1]).text()).toEqual('MEV1002');
                });

                describe('traversing through sortable columns list', function () {
                    var sortableColumnsCounter, sortableColumnsHeaders;
                    var initializeSortableColumnHeaders = function () {
                        var pairColumnHeaders = [
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.STATUS_LABEL',
                                class: 'assetStatusLbl',
                                attrName: 'status'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MEV.MEV_LABEL',
                                class: 'assetMevLbl',
                                attrName: 'mevName'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.FIELD_OPERATOR.FIELD_OPERATOR_SHORT_LABEL',
                                class: 'assetFieldOperatorLbl',
                                attrName: 'fieldOperatorName'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.EHT.EHT_LABEL',
                                class: 'assetEhtLbl',
                                attrName: 'ehtName'
                            },
                            {
                                hasSearch: true,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.ZONE_LABEL',
                                class: 'assetZoneLbl',
                                attrName: 'pairZone'
                            },
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.START_DATE_LABEL',
                                class: 'assetStartDateLbl',
                                attrName: 'startDate'
                            },
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: true,
                                lbl: 'ASSETS.MISC.END_DATE_LABEL',
                                class: 'assetEndDateLbl',
                                attrName: 'endDate'
                            },
                            {
                                hasSearch: false,
                                isSearchOpen: false,
                                searchTerm: '',
                                hasAscendingDescending: false,
                                lbl: 'COMMON.ACTIONS.ACTIONS',
                                class: 'assetActionsLbl',
                                attrName: ''
                            }
                        ];
                        sortableColumnsCounter = 0;
                        sortableColumnsHeaders = [];
                        for (var i = 0, length = pairColumnHeaders.length; i < length; i++) {
                            if (pairColumnHeaders[i].hasAscendingDescending) {
                                sortableColumnsCounter++;
                                sortableColumnsHeaders.push(pairColumnHeaders[i]);
                            }
                        }
                    }

                    initializeSortableColumnHeaders();

                    it('expect sorting icon to be displayed for sortable columns', function () {
                        var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                        expect(sortIconElements.length).toEqual(sortableColumnsCounter);
                    });

                    sortableColumnsHeaders.forEach(function (header, index) {

                        it('when sorting column is set to ' + header.attrName, function () {
                            // Clear default sorting settings
                            isolatedScope.misc.sortCol.colName = '';
                            isolatedScope.misc.sortCol.order = 0;

                            // Set sorting column to header.attrName
                            var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.' + header.class + ' svg.icon-fill-arrow');
                            angular.element(sortIconElement).triggerHandler('click');

                            // Expect sorting column to be set to header.attrName in ascending order
                            expect(isolatedScope.misc.sortCol.colName).toEqual(header.attrName);
                            expect(isolatedScope.misc.sortCol.order).toEqual(0);

                            // When current sorting order is ascending and sorting icon is clicked                            
                            // Sorting order already set to ascending
                            // Trigger click of sorting icon
                            angular.element(sortIconElement).triggerHandler('click');
                            // Expect sorting order to be set to descending
                            expect(isolatedScope.misc.sortCol.order).toEqual(1);
                            // Expect records to be sorted in descending order of header.attrName
                            var pairAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.assetMevLbl');
                            var orderedPairList = [];
                            for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                                orderedPairList.push({});
                                for (var key in isolatedScope.data.list[i]) {
                                    if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                        orderedPairList[i][key] = isolatedScope.data.list[i][key]
                                    }
                                }
                            }
                            orderedPairList = $filter('orderBy')(orderedPairList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                            for (var i = 0, j = 0, length = orderedPairList.length; i < length; i++, j++) {
                                expect(angular.element(pairAttrRows[j]).text()).toEqual(orderedPairList[i]['mev']['name']);
                            }

                            // When current sorting order is descending and sorting icon is clicked                            
                            // Sorting order already set to descending
                            // Trigger click of sorting icon
                            angular.element(sortIconElement).triggerHandler('click');
                            // Expect sorting order to be set to ascending
                            expect(isolatedScope.misc.sortCol.order).toEqual(0);
                            // Expect records to be sorted in ascending order of header.attrName
                            pairAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.assetMevLbl');
                            orderedPairList = [];
                            for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                                orderedPairList.push({});
                                for (var key in isolatedScope.data.list[i]) {
                                    if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                        orderedPairList[i][key] = isolatedScope.data.list[i][key]
                                    }
                                }
                            }
                            orderedPairList = $filter('orderBy')(orderedPairList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                            for (var i = 0, j = 0, length = orderedPairList.length; i < length; i++, j++) {
                                expect(angular.element(pairAttrRows[j]).text()).toEqual(orderedPairList[i]['mev']['name']);
                            }
                        });
                    });

                });

            });

            describe('when mev status is inactive', function () {

                it('expect red status icon to be displayed', function () {
                    var mevsList = [
                        {
                            id: 1,
                            name: "MEV1001",
                            plateNumber: "SGX1001E",
                            imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                            status: 3,
                            baseLocation: {
                                id: 2,
                                name: "25 Kallang Avenue"
                            },
                            fieldOperators: [
                                {
                                    id: 1,
                                    name: "FO1"
                                },
                                {
                                    id: 2,
                                    name: "FO2"
                                }
                            ],
                            eht: {
                                id: 1,
                                name: 'EHT1001'
                            },
                            mileage: 21,
                            index: 0
                        }
                    ]
                    $scope.data = {
                        title: '',
                        type: 'assets',
                        currentTab: 'allMevs',
                        list: mevsList
                    };
                    directiveElement = getCompiledElement($scope);

                    var mevInactiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.red'));
                    var mevActiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.green'));

                    expect(mevInactiveStatusElements.length).toEqual(1);
                    expect(mevActiveStatusElements.length).toEqual(0);
                });

            });

            describe('when mev status is active', function () {

                it('expect green status icon to be displayed', function () {
                    var mevsList = [
                        {
                            id: 1,
                            name: "MEV1001",
                            plateNumber: "SGX1001E",
                            imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                            status: 1,
                            baseLocation: {
                                id: 2,
                                name: "25 Kallang Avenue"
                            },
                            fieldOperators: [
                                {
                                    id: 1,
                                    name: "FO1"
                                },
                                {
                                    id: 2,
                                    name: "FO2"
                                }
                            ],
                            eht: {
                                id: 1,
                                name: 'EHT1001'
                            },
                            mileage: 21,
                            index: 0
                        }
                    ]
                    $scope.data = {
                        title: '',
                        type: 'assets',
                        currentTab: 'allMevs',
                        list: mevsList
                    };
                    directiveElement = getCompiledElement($scope);

                    var mevActiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.green'));
                    var mevInactiveStatusElements = angular.element(directiveElement[0].querySelector('div.assetStatus.red'));

                    expect(mevActiveStatusElements.length).toEqual(1);
                    expect(mevInactiveStatusElements.length).toEqual(0);
                });

            });

            describe('when mev name is clicked', function () {

                it('expect mev details tab to be opened', function () {
                    var mevNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetMevLbl'));
                    if (mevNameLinks.length == 1) {
                        $(mevNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.mev_detail', undefined, undefined, isolatedScope.data.list[0].id, true);
                });

            });

            describe('when field operator name is clicked', function () {

                it('expect field operator details tab to be opened', function () {
                    var fieldOperatorNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetFieldOperatorLbl'));
                    if (fieldOperatorNameLinks.length == 1) {
                        $(fieldOperatorNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.fieldOperator_detail', undefined, undefined, isolatedScope.data.list[0].id, true);
                });

            });

            describe('when eht name is clicked', function () {

                it('expect eht details tab to be opened', function () {
                    var ehtNameLinks = angular.element(directiveElement[0].querySelector('div.tblColumn.assetEhtLbl'));
                    if (ehtNameLinks.length == 1) {
                        $(ehtNameLinks[0]).trigger('click');
                    }
                    expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.eht_detail', undefined, undefined, isolatedScope.data.list[0].id, true);
                });

            });

        });

    });

    describe('when data.type is specialEvents', function () {

        beforeEach(function () {
            $scope.data = {
                title: '',
                type: 'specialEvents',
                currentTab: '',
                list: []
            };
            directiveElement = getCompiledElement($scope);
            isolatedScope = directiveElement.isolateScope();
        });

        it('expect headerList to contain special event attributes', function () {
            var joc = jasmine.objectContaining;
            var expectedResponse = [
                joc({
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: true,
                    lbl: 'SPECIAL_EVENTS.EVENT_ID_LABEL',
                    class: 'specialEventIdLbl',
                    attrName: 'id'
                }),
                joc({
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: true,
                    lbl: 'SPECIAL_EVENTS.EVENT_NAME_LABEL',
                    class: 'specialEventNameLbl',
                    attrName: 'name'
                }),
                joc({
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: true,
                    lbl: 'SPECIAL_EVENTS.EVENT_TYPE_LABEL',
                    class: 'specialEventTypeLbl',
                    attrName: 'eventType'
                }),
                joc({
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: false,
                    lbl: 'SPECIAL_EVENTS.ACTIVE_PERIOD_LABEL',
                    class: 'specialEventActivePeriodLbl',
                    attrName: 'activePeriod'
                }),
                joc({
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: false,
                    lbl: 'SPECIAL_EVENTS.ACTIVE_PERIOD_TIME_LABEL',
                    class: 'specialEventActivePeriodLbl',
                    attrName: 'activePeriodTime'
                }),
                joc({
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: false,
                    lbl: 'COMMON.ACTIONS.ACTIONS',
                    class: 'specialEventActionsLbl',
                    attrName: ''
                })
            ];
            expect(isolatedScope.misc.headerList).toEqual(expectedResponse);
        });

        it('expect sort column to be set to id', function () {
            expect(isolatedScope.misc.sortCol.colName).toEqual('id');
        });

        it('expect sort column order to be set to desc', function () {
            expect(isolatedScope.misc.sortCol.order).toEqual(1);
        });

        it('expect searchFilterQuery to be empty', function () {
            expect(isolatedScope.misc.searchFilterQuery).toEqual('');
        });

        it('expect btnList to contain create-special-event button', function () {
            expect(isolatedScope.misc.btnList.length).toEqual(1);
            var joc = jasmine.objectContaining({
                stateName: 'root.create_special_event',
                lbl: 'SPECIAL_EVENTS.NEW_SPECIAL_EVENT'
            });
            expect(isolatedScope.misc.btnList[0]).toEqual(joc);
        });

        describe('when new-special-event button is clicked', function () {

            var isolatedScopeWatchersCount;

            beforeEach(function (done) {
                spyOn(isolatedScope, 'newXXX').and.callThrough();
                spyOn(isolatedScope, 'goToPage');

                var btnElts = directiveElement.find('button');
                if (btnElts.length == 1) {
                    angular.element(btnElts[0]).triggerHandler('click');
                    $scope.$digest();
                }
                done();
            });

            it('expect newXXX to be called with special-event-button-object', function () {
                expect(isolatedScope.newXXX).toHaveBeenCalledWith(isolatedScope.misc.btnList[0]);
            });

            it('expect to navigate to special event create view', function () {
                expect(isolatedScope.goToPage).toHaveBeenCalledWith('root.create_special_event', undefined, undefined, undefined, true);
            });

        });

        describe('when search is allowed on column', function () {

            beforeEach(function () {
                var specialEventsList = [
                    {
                        id: 10000,
                        name: "YOG2017",
                        eventType: "Sports",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: "2017-04-01",
                        endDate: "2018-04-01",
                        startTime: "10:00",
                        endTime: "15:00",
                        activeDays: "1010101",
                        remarks: "Heavy traffic expected"
                    },
                    {
                        id: 10001,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: null,
                        endDate: null,
                        startTime: "16:30",
                        endTime: "17:30",
                        activeDays: "0000100",
                        remarks: "Medium traffic expected"
                    },
                    {
                        id: 10002,
                        name: "IT Expo",
                        eventType: "Technology",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: "2017-05-01",
                        endDate: "2017-05-04",
                        startTime: null,
                        endTime: null,
                        activeDays: null,
                        remarks: "Road blocks set up"
                    }
                ];
                $scope.data = {
                    title: '',
                    type: 'specialEvents',
                    currentTab: '',
                    list: specialEventsList
                };
                directiveElement = getCompiledElement($scope);
                isolatedScope = directiveElement.isolateScope();
            });

            var searchableColumnsCounter;

            beforeEach(function () {
                searchableColumnsCounter = 0;
                for (var i = 0, length = isolatedScope.misc.headerList.length; i < length; i++) {
                    if (isolatedScope.misc.headerList[i].hasSearch) {
                        searchableColumnsCounter++;
                    }
                }
            });

            it('expect search icon to be displayed', function () {
                var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                searchIconElements.forEach(function (elt, index) {
                    expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                });
            });

            it('expect search input box to be hidden', function () {
                var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                searchInputElements.forEach(function (elt, index) {
                    expect(angular.element(elt).hasClass('ng-hide')).toBeTruthy();
                });
            });

            describe('when search icon is clicked', function () {

                var triggerAllSearchColumns = function () {
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    searchIconElements.forEach(function (elt, index) {
                        angular.element(elt).triggerHandler('click');
                    });
                };

                it('expect search icon to be hidden', function () {
                    triggerAllSearchColumns();
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                    searchIconElements.forEach(function (elt, index) {
                        var nonSearchColContainerElement = angular.element(searchIconElements[0]).parent();
                        expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                    });
                });

                it('expect header name to be hidden', function () {
                    triggerAllSearchColumns();
                    var headerNameElementsWithSearch = [],
                        headerNameElementsWithSearchCounter = 0;
                    var headerNameElements = directiveElement[0].querySelectorAll('div.nonSearchColContainer span.lbl');
                    headerNameElements.forEach(function (elt, index) {
                        var previousElement = elt.previousElementSibling;
                        if (previousElement) {
                            headerNameElementsWithSearch.push(elt);
                            headerNameElementsWithSearchCounter++;
                        }
                    })
                    expect(headerNameElementsWithSearchCounter).toEqual(searchableColumnsCounter);
                    headerNameElementsWithSearch.forEach(function (elt, index) {
                        var nonSearchColContainerElement = angular.element(elt).parent();
                        expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                    });
                });

                it('expect sorting icon to be hidden', function () {
                    triggerAllSearchColumns();
                    var sortIconElementsWithSearch = [],
                        sortIconElementsWithSearchCounter = 0,
                        previousElement, previousToPreviousElement;
                    var searchIconElementsWithSortCounter = 0,
                        nextElement, nextToNextElement;
                    var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                    sortIconElements.forEach(function (elt, index) {
                        previousElement = elt.previousElementSibling;
                        if (previousElement) {
                            previousToPreviousElement = previousElement.previousElementSibling;
                        }
                        if (previousToPreviousElement) {
                            sortIconElementsWithSearch.push(elt);
                            sortIconElementsWithSearchCounter++;
                        }
                    })
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    searchIconElements.forEach(function (elt, index) {
                        nextElement = elt.nextElementSibling;
                        if (nextElement) {
                            nextToNextElement = nextElement.nextElementSibling;
                        }
                        if (nextToNextElement) {
                            searchIconElementsWithSortCounter++;
                        }
                    })
                    expect(sortIconElementsWithSearchCounter).toEqual(searchIconElementsWithSortCounter);
                    sortIconElementsWithSearch.forEach(function (elt, index) {
                        var nonSearchColContainerElement = angular.element(elt).parent();
                        expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                    });
                });

                it('expect search input box to be displayed', function () {
                    triggerAllSearchColumns();
                    var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                    expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    searchInputElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                    });
                });

                it('expect search input box to have auto-focus', function () {
                    var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input[focus-on]');
                    expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                });

                describe('when searchTerm is non-empty', function () {

                    it('expect displayed records to be filtered by searchTerm', function () {
                        var specialEventTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(specialEventTableRows.length).toEqual(3);

                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.specialEventNameLbl svg.icon-magnifying-glass');
                        angular.element(searchIconElements[0]).triggerHandler('click');
                        isolatedScope.misc.headerList[1].searchTerm = 'YOG';
                        $scope.$digest();
                        specialEventTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(specialEventTableRows.length).toEqual(1);
                    });

                    describe('when search input is not focused', function () {

                        it('expect search input box to be displayed', function () {
                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.specialEventNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');

                            isolatedScope.misc.headerList[2].searchTerm = 'Sports';
                            $scope.$digest();
                            var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.specialEventNameLbl input');
                            expect(searchInputElements.length).toEqual(1);

                            angular.element(searchIconElements[0]).triggerHandler('blur');
                            $scope.$digest();
                            searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.specialEventNameLbl input');
                            expect(searchInputElements.length).toEqual(1);
                        });

                    });

                });

                describe('when searchTerm is empty', function () {

                    it('expect all records to be displayed', function () {
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.specialEventTypeLbl svg.icon-magnifying-glass');
                        angular.element(searchIconElements[0]).triggerHandler('click');

                        isolatedScope.misc.headerList[2].searchTerm = 'Sports';
                        $scope.$digest();
                        var specialEventTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(specialEventTableRows.length).toEqual(1);

                        isolatedScope.misc.headerList[2].searchTerm = '';
                        $scope.$digest();
                        specialEventTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(specialEventTableRows.length).toEqual(3);
                    });

                    describe('when search input is not focused', function () {

                        beforeEach(function () {
                            // Triggering click event on search icon to auto-focus the search input box
                            var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.specialEventNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElement).triggerHandler('click');
                            $scope.$digest();
                            // Triggering the ng-blur event on search input element
                            var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.specialEventNameLbl input');
                            angular.element(searchInputElement).triggerHandler('blur');
                            $scope.$digest();
                        });

                        it('expect search input box to be hidden', function () {
                            var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.specialEventNameLbl input');
                            expect(angular.element(searchInputElement).hasClass('ng-hide')).toBeTruthy();
                        });

                        it('expect search icon to be displayed', function () {
                            var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.specialEventNameLbl svg.icon-magnifying-glass');
                            var nonSearchColContainerElement = angular.element(searchIconElement).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                        });

                        it('expect header name to be displayed', function () {
                            var headerNameElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.specialEventNameLbl span.lbl');
                            var nonSearchColContainerElement = angular.element(headerNameElement).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                        });

                        it('expect sorting icon to be displayed', function () {
                            var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.specialEventNameLbl svg.icon-fill-arrow');
                            var nonSearchColContainerElement = angular.element(sortIconElement).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                        });

                    });

                });

                describe('when search is triggered on multiple columns', function () {

                    it('expect records to be filtered by all search terms', function () {
                        var specialEventTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(specialEventTableRows.length).toEqual(3);

                        // Set first search column - Name
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.specialEventNameLbl svg.icon-magnifying-glass');
                        angular.element(searchIconElements[0]).triggerHandler('click');
                        isolatedScope.misc.headerList[1].searchTerm = 'YOG2017';
                        $scope.$digest();

                        specialEventTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(specialEventTableRows.length).toEqual(1);

                        // Set second search column - Base Location
                        searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.specialEventTypeLbl svg.icon-magnifying-glass');
                        angular.element(searchIconElements[0]).triggerHandler('click');
                        isolatedScope.misc.headerList[2].searchTerm = 'Religion';
                        $scope.$digest();

                        specialEventTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(specialEventTableRows.length).toEqual(0);

                        // Clear second search term
                        isolatedScope.misc.headerList[2].searchTerm = '';
                        $scope.$digest();

                        specialEventTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(specialEventTableRows.length).toEqual(1);

                    });

                });

            });

        });

        describe('when sorting is allowed on column', function () {

            beforeEach(function () {
                var specialEventsList = [
                    {
                        id: 10000,
                        name: "YOG2017",
                        eventType: "Sports",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: "2017-04-01",
                        endDate: "2018-04-01",
                        startTime: "10:00",
                        endTime: "15:00",
                        activeDays: "1010101",
                        remarks: "Heavy traffic expected"
                    },
                    {
                        id: 10001,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: null,
                        endDate: null,
                        startTime: "16:30",
                        endTime: "17:30",
                        activeDays: "0000100",
                        remarks: "Medium traffic expected"
                    },
                    {
                        id: 10002,
                        name: "IT Expo",
                        eventType: "Technology",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: "2017-05-01",
                        endDate: "2017-05-04",
                        startTime: null,
                        endTime: null,
                        activeDays: null,
                        remarks: "Road blocks set up"
                    }
                ];
                $scope.data = {
                    title: '',
                    type: 'specialEvents',
                    currentTab: '',
                    list: specialEventsList
                };
                directiveElement = getCompiledElement($scope);
                isolatedScope = directiveElement.isolateScope();
            });

            it('expect default sorting column to be set to id and order to be desc', function () {
                expect(isolatedScope.misc.sortCol.colName).toEqual('id');
                expect(isolatedScope.misc.sortCol.order).toEqual(1);
            });

            it('expect records to be sorted in ascending order of name', function () {
                var specialEventNameRows = directiveElement[0].querySelectorAll('div.tblColumn.specialEventNameLbl');
                expect(angular.element(specialEventNameRows[0]).text()).toEqual('IT Expo');
                expect(angular.element(specialEventNameRows[1]).text()).toEqual('Friday Prayer');
                expect(angular.element(specialEventNameRows[2]).text()).toEqual('YOG2017');
            });

            describe('traversing through sortable columns list', function () {
                var sortableColumnsCounter, sortableColumnsHeaders;
                var initializeSortableColumnHeaders = function () {
                    var specialEventColumnHeaders = [
                        {
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'SPECIAL_EVENTS.EVENT_ID_LABEL',
                            class: 'specialEventIdLbl',
                            attrName: 'id'
                        },
                        {
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'SPECIAL_EVENTS.EVENT_NAME_LABEL',
                            class: 'specialEventNameLbl',
                            attrName: 'name'
                        },
                        {
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'SPECIAL_EVENTS.EVENT_TYPE_LABEL',
                            class: 'specialEventTypeLbl',
                            attrName: 'eventType'
                        },
                        {
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: false,
                            lbl: 'SPECIAL_EVENTS.ACTIVE_PERIOD_LABEL',
                            class: 'specialEventActivePeriodLbl',
                            attrName: 'activePeriod'
                        },
                        {
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: false,
                            lbl: 'COMMON.ACTIONS.ACTIONS',
                            class: 'specialEventActionsLbl',
                            attrName: ''
                        }
                    ];
                    sortableColumnsCounter = 0;
                    sortableColumnsHeaders = [];
                    for (var i = 0, length = specialEventColumnHeaders.length; i < length; i++) {
                        if (specialEventColumnHeaders[i].hasAscendingDescending) {
                            sortableColumnsCounter++;
                            sortableColumnsHeaders.push(specialEventColumnHeaders[i]);
                        }
                    }
                }

                initializeSortableColumnHeaders();

                it('expect sorting icon to be displayed for sortable columns', function () {
                    var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                    expect(sortIconElements.length).toEqual(sortableColumnsCounter);
                });

                sortableColumnsHeaders.forEach(function (header, index) {

                    it('when sorting column is set to ' + header.attrName, function () {
                        // Clear default sorting settings
                        isolatedScope.misc.sortCol.colName = '';
                        isolatedScope.misc.sortCol.order = 0;

                        // Set sorting column to header.attrName
                        var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.' + header.class + ' svg.icon-fill-arrow');
                        angular.element(sortIconElement).triggerHandler('click');

                        // Expect sorting column to be set to header.attrName in ascending order
                        expect(isolatedScope.misc.sortCol.colName).toEqual(header.attrName);
                        expect(isolatedScope.misc.sortCol.order).toEqual(0);

                        // When current sorting order is ascending and sorting icon is clicked                            
                        // Sorting order already set to ascending
                        // Trigger click of sorting icon
                        angular.element(sortIconElement).triggerHandler('click');
                        // Expect sorting order to be set to descending
                        expect(isolatedScope.misc.sortCol.order).toEqual(1);
                        // Expect records to be sorted in descending order of header.attrName
                        var specialEventAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.specialEventNameLbl');
                        var orderedSpecialEventList = [];
                        for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                            orderedSpecialEventList.push({});
                            for (var key in isolatedScope.data.list[i]) {
                                if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                    orderedSpecialEventList[i][key] = isolatedScope.data.list[i][key]
                                }
                            }
                        }
                        orderedSpecialEventList = $filter('orderBy')(orderedSpecialEventList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                        for (var i = 0, j = 0, length = orderedSpecialEventList.length; i < length; i++, j++) {
                            expect(angular.element(specialEventAttrRows[j]).text()).toEqual(orderedSpecialEventList[i]['name']);
                        }

                        // When current sorting order is descending and sorting icon is clicked                            
                        // Sorting order already set to descending
                        // Trigger click of sorting icon
                        angular.element(sortIconElement).triggerHandler('click');
                        // Expect sorting order to be set to ascending
                        expect(isolatedScope.misc.sortCol.order).toEqual(0);
                        // Expect records to be sorted in ascending order of header.attrName
                        specialEventAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.specialEventNameLbl');
                        orderedSpecialEventList = [];
                        for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                            orderedSpecialEventList.push({});
                            for (var key in isolatedScope.data.list[i]) {
                                if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                    orderedSpecialEventList[i][key] = isolatedScope.data.list[i][key]
                                }
                            }
                        }
                        orderedSpecialEventList = $filter('orderBy')(orderedSpecialEventList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                        for (var i = 0, j = 0, length = orderedSpecialEventList.length; i < length; i++, j++) {
                            expect(angular.element(specialEventAttrRows[j]).text()).toEqual(orderedSpecialEventList[i]['name']);
                        }
                    });
                });

            });

        });

    });

    describe('when data.type is enforcementLocations', function () {

        beforeEach(function () {
            $scope.data = {
                title: '',
                type: 'enforcementLocations',
                currentTab: '',
                list: []
            };
            directiveElement = getCompiledElement($scope);
            isolatedScope = directiveElement.isolateScope();
        });

        it('expect headerList to contain enforcement locations attributes', function () {
            var joc = jasmine.objectContaining;
            var expectedResponse = [
                joc({
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: true,
                    lbl: 'ENFORCEMENT_LOCATIONS.LOCATION_ID_LABEL',
                    class: 'enforcementLocationIdLbl',
                    attrName: 'id'
                }),
                joc({
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: true,
                    lbl: 'ENFORCEMENT_LOCATIONS.NAME_LABEL',
                    class: 'enforcementLocationNameLbl',
                    attrName: 'name'
                }),
                joc({
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: true,
                    lbl: 'ENFORCEMENT_LOCATIONS.LOCATION_TYPE_LABEL',
                    class: 'enforcementLocationTypeLbl',
                    attrName: 'locationType'
                }),
                joc({
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: false,
                    lbl: 'ENFORCEMENT_LOCATIONS.LATITUDE_LABEL',
                    class: 'enforcementLocationLatitudeLbl',
                    attrName: 'latitude'
                }),
                joc({
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: '',
                    hasAscendingDescending: false,
                    lbl: 'ENFORCEMENT_LOCATIONS.LONGITUDE_LABEL',
                    class: 'enforcementLocationLongitudeLbl',
                    attrName: 'longitude'
                })
            ];
            expect(isolatedScope.misc.headerList).toEqual(expectedResponse);
        });

        it('expect sort column to be set to name', function () {
            expect(isolatedScope.misc.sortCol.colName).toEqual('name');
        });

        it('expect sort column order to be set to ascending', function () {
            expect(isolatedScope.misc.sortCol.order).toEqual(0);
        });

        it('expect searchFilterQuery to be empty', function () {
            expect(isolatedScope.misc.searchFilterQuery).toEqual('');
        });

        it('expect button list to contain update-regular-job-car-parks button', function () {
            expect(isolatedScope.misc.btnList.length).toEqual(1);
            var joc = jasmine.objectContaining({
                stateName: 'root.update_car_park',
                lbl: 'ENFORCEMENT_LOCATIONS.REP_AUTOMATIC_JOB_CONFIGURATION'
            });
            expect(isolatedScope.misc.btnList[0]).toEqual(joc);
        });

        describe('when search is allowed on column', function () {

            beforeEach(function () {
                var enforcementLocationList = [
                    {
                        activeEndDate: "2017-11-15",
                        activeStartDate: "2016-11-15",
                        activeTimeEnd: "02:00",
                        activeTimeStart: "01:00",
                        address: "25 Kallang Avenue",
                        geometry: "[{lat: 25.774, lng: -80.190}, {lat: 18.466, lng: -66.118}, {lat: 32.321, lng: -64.757}, {lat: 25.774, lng: -80.190}]",
                        id: 10020,
                        locationType: "Road Side Car Park",
                        name: "Kallang Avenue",
                        violationType: "Illegal parking",
                        latitude: 1.3240000009536743,
                        longitude: 101.30000305175781
                    },
                    {
                        activeEndDate: "2017-11-15",
                        activeStartDate: "2016-11-15",
                        activeTimeEnd: "02:00",
                        activeTimeStart: "01:00",
                        address: "25 MG Road",
                        geometry: "[{lat: 25.774, lng: -80.190}, {lat: 18.466, lng: -66.118}, {lat: 32.321, lng: -64.757}, {lat: 25.774, lng: -80.190}]",
                        id: 10020,
                        locationType: "Road Side Car Park",
                        name: "MG Road Crossing",
                        violationType: "Illegal parking",
                        latitude: 1.3240000009536743,
                        longitude: 101.30000305175781
                    }, {
                        activeEndDate: "2017-11-15",
                        activeStartDate: "2016-11-15",
                        activeTimeEnd: "02:00",
                        activeTimeStart: "01:00",
                        address: "102, SaltLake Road",
                        geometry: "[{lat: 25.774, lng: -80.190}, {lat: 18.466, lng: -66.118}, {lat: 32.321, lng: -64.757}, {lat: 25.774, lng: -80.190}]",
                        id: 10020,
                        locationType: "Hot Spot",
                        name: "SDF Crossing",
                        violationType: "Illegal parking",
                        latitude: 1.3240000009536743,
                        longitude: 101.30000305175781
                    }
                ];
                $scope.data = {
                    title: '',
                    type: 'enforcementLocations',
                    currentTab: '',
                    list: enforcementLocationList
                };
                directiveElement = getCompiledElement($scope);
                isolatedScope = directiveElement.isolateScope();
            });

            var searchableColumnsCounter;

            beforeEach(function () {
                searchableColumnsCounter = 0;
                for (var i = 0, length = isolatedScope.misc.headerList.length; i < length; i++) {
                    if (isolatedScope.misc.headerList[i].hasSearch) {
                        searchableColumnsCounter++;
                    }
                }
            });

            it('expect search icon to be displayed', function () {
                var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                searchIconElements.forEach(function (elt, index) {
                    expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                });
            });

            it('expect search input box to be hidden', function () {
                var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                searchInputElements.forEach(function (elt, index) {
                    expect(angular.element(elt).hasClass('ng-hide')).toBeTruthy();
                });
            });

            describe('when search icon is clicked', function () {

                var triggerAllSearchColumns = function () {
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    searchIconElements.forEach(function (elt, index) {
                        angular.element(elt).triggerHandler('click');
                    });
                };

                it('expect search icon to be hidden', function () {
                    triggerAllSearchColumns();
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    expect(searchIconElements.length).toEqual(searchableColumnsCounter);
                    searchIconElements.forEach(function (elt, index) {
                        var nonSearchColContainerElement = angular.element(searchIconElements[0]).parent();
                        expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                    });
                });

                it('expect header name to be hidden', function () {
                    triggerAllSearchColumns();
                    var headerNameElementsWithSearch = [],
                        headerNameElementsWithSearchCounter = 0;
                    var headerNameElements = directiveElement[0].querySelectorAll('div.nonSearchColContainer span.lbl');
                    headerNameElements.forEach(function (elt, index) {
                        var previousElement = elt.previousElementSibling;
                        if (previousElement) {
                            headerNameElementsWithSearch.push(elt);
                            headerNameElementsWithSearchCounter++;
                        }
                    })
                    expect(headerNameElementsWithSearchCounter).toEqual(searchableColumnsCounter);
                    headerNameElementsWithSearch.forEach(function (elt, index) {
                        var nonSearchColContainerElement = angular.element(elt).parent();
                        expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                    });
                });

                it('expect sorting icon to be hidden', function () {
                    triggerAllSearchColumns();
                    var sortIconElementsWithSearch = [],
                        sortIconElementsWithSearchCounter = 0,
                        previousElement, previousToPreviousElement;
                    var searchIconElementsWithSortCounter = 0,
                        nextElement, nextToNextElement;
                    var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                    sortIconElements.forEach(function (elt, index) {
                        previousElement = elt.previousElementSibling;
                        if (previousElement) {
                            previousToPreviousElement = previousElement.previousElementSibling;
                        }
                        if (previousToPreviousElement) {
                            sortIconElementsWithSearch.push(elt);
                            sortIconElementsWithSearchCounter++;
                        }
                    })
                    var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-magnifying-glass');
                    searchIconElements.forEach(function (elt, index) {
                        nextElement = elt.nextElementSibling;
                        if (nextElement) {
                            nextToNextElement = nextElement.nextElementSibling;
                        }
                        if (nextToNextElement) {
                            searchIconElementsWithSortCounter++;
                        }
                    })
                    expect(sortIconElementsWithSearchCounter).toEqual(searchIconElementsWithSortCounter);
                    sortIconElementsWithSearch.forEach(function (elt, index) {
                        var nonSearchColContainerElement = angular.element(elt).parent();
                        expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeTruthy();
                    });
                });

                it('expect search input box to be displayed', function () {
                    triggerAllSearchColumns();
                    var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input');
                    expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                    searchInputElements.forEach(function (elt, index) {
                        expect(angular.element(elt).hasClass('ng-hide')).toBeFalsy();
                    });
                });

                it('expect search input box to have auto-focus', function () {
                    var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl input[focus-on]');
                    expect(searchInputElements.length).toEqual(searchableColumnsCounter);
                });

                describe('when searchTerm is non-empty', function () {

                    it('expect displayed records to be filtered by searchTerm', function () {
                        var enforcementListTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(enforcementListTableRows.length).toEqual(3);

                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.enforcementLocationNameLbl svg.icon-magnifying-glass');
                        angular.element(searchIconElements[0]).triggerHandler('click');
                        isolatedScope.misc.headerList[1].searchTerm = 'Kallang';
                        $scope.$digest();
                        enforcementListTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(enforcementListTableRows.length).toEqual(1);
                    });

                    describe('when search input is not focused', function () {

                        it('expect search input box to be displayed', function () {
                            var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.enforcementLocationNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElements[0]).triggerHandler('click');

                            isolatedScope.misc.headerList[2].searchTerm = 'SDF';
                            $scope.$digest();
                            var searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.enforcementLocationNameLbl input');
                            expect(searchInputElements.length).toEqual(1);

                            angular.element(searchIconElements[0]).triggerHandler('blur');
                            $scope.$digest();
                            searchInputElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.enforcementLocationNameLbl input');
                            expect(searchInputElements.length).toEqual(1);
                        });

                    });

                });

                describe('when searchTerm is empty', function () {

                    it('expect all records to be displayed', function () {
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.enforcementLocationTypeLbl svg.icon-magnifying-glass');
                        angular.element(searchIconElements[0]).triggerHandler('click');

                        isolatedScope.misc.headerList[2].searchTerm = 'Car';
                        $scope.$digest();
                        var enforcementListTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(enforcementListTableRows.length).toEqual(2);

                        isolatedScope.misc.headerList[2].searchTerm = '';
                        $scope.$digest();
                        enforcementListTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(enforcementListTableRows.length).toEqual(3);
                    });

                    describe('when search input is not focused', function () {

                        beforeEach(function () {
                            // Triggering click event on search icon to auto-focus the search input box
                            var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.enforcementLocationNameLbl svg.icon-magnifying-glass');
                            angular.element(searchIconElement).triggerHandler('click');
                            $scope.$digest();
                            // Triggering the ng-blur event on search input element
                            var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.enforcementLocationNameLbl input');
                            angular.element(searchInputElement).triggerHandler('blur');
                            $scope.$digest();
                        });

                        it('expect search input box to be hidden', function () {
                            var searchInputElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.enforcementLocationNameLbl input');
                            expect(angular.element(searchInputElement).hasClass('ng-hide')).toBeTruthy();
                        });

                        it('expect search icon to be displayed', function () {
                            var searchIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.enforcementLocationNameLbl svg.icon-magnifying-glass');
                            var nonSearchColContainerElement = angular.element(searchIconElement).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                        });

                        it('expect header name to be displayed', function () {
                            var headerNameElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.enforcementLocationNameLbl span.lbl');
                            var nonSearchColContainerElement = angular.element(headerNameElement).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                        });

                        it('expect sorting icon to be displayed', function () {
                            var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.enforcementLocationNameLbl svg.icon-fill-arrow');
                            var nonSearchColContainerElement = angular.element(sortIconElement).parent();
                            expect(nonSearchColContainerElement.hasClass('ng-hide')).toBeFalsy();
                        });

                    });

                });

                describe('when search is triggered on multiple columns', function () {

                    it('expect records to be filtered by all search terms', function () {
                        var enforcementListTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(enforcementListTableRows.length).toEqual(3);

                        // Set first search column - Address
                        var searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.enforcementLocationNameLbl svg.icon-magnifying-glass');
                        angular.element(searchIconElements[0]).triggerHandler('click');
                        isolatedScope.misc.headerList[1].searchTerm = 'Kallang';
                        $scope.$digest();

                        enforcementListTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(enforcementListTableRows.length).toEqual(1);

                        // Set second search column - Location Type
                        searchIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl.enforcementLocationTypeLbl svg.icon-magnifying-glass');
                        angular.element(searchIconElements[0]).triggerHandler('click');
                        isolatedScope.misc.headerList[2].searchTerm = 'Hot';
                        $scope.$digest();

                        enforcementListTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(enforcementListTableRows.length).toEqual(0);

                        // Clear second search term
                        isolatedScope.misc.headerList[2].searchTerm = '';
                        $scope.$digest();

                        enforcementListTableRows = directiveElement[0].querySelectorAll('div.tableContents div.tblRow');
                        expect(enforcementListTableRows.length).toEqual(1);

                    });

                });

            });

        });
        
        describe('when sorting is allowed on column', function () {

            beforeEach(function () {
                var enforcementLocationList = [
                    {
                        activeEndDate: "2017-11-15",
                        activeStartDate: "2016-11-15",
                        activeTimeEnd: "02:00",
                        activeTimeStart: "01:00",
                        address: "25 Kallang Avenue",
                        geometry: "[{lat: 25.774, lng: -80.190}, {lat: 18.466, lng: -66.118}, {lat: 32.321, lng: -64.757}, {lat: 25.774, lng: -80.190}]",
                        id: 10020,
                        locationType: "Road Side Car Park",
                        name: "Kallang Avenue",
                        violationType: "Illegal parking",
                        latitude: 1.3240000009536743,
                        longitude: 101.30000305175781
                    },
                    {
                        activeEndDate: "2017-11-15",
                        activeStartDate: "2016-11-15",
                        activeTimeEnd: "02:00",
                        activeTimeStart: "01:00",
                        address: "25 MG Road",
                        geometry: "[{lat: 25.774, lng: -80.190}, {lat: 18.466, lng: -66.118}, {lat: 32.321, lng: -64.757}, {lat: 25.774, lng: -80.190}]",
                        id: 10020,
                        locationType: "Road Side Car Park",
                        name: "MG Road Crossing",
                        violationType: "Illegal parking",
                        latitude: 1.3240000009536743,
                        longitude: 101.30000305175781
                    }, {
                        activeEndDate: "2017-11-15",
                        activeStartDate: "2016-11-15",
                        activeTimeEnd: "02:00",
                        activeTimeStart: "01:00",
                        address: "102, SaltLake Road",
                        geometry: "[{lat: 25.774, lng: -80.190}, {lat: 18.466, lng: -66.118}, {lat: 32.321, lng: -64.757}, {lat: 25.774, lng: -80.190}]",
                        id: 10020,
                        locationType: "Hot Spot",
                        name: "SDF Crossing",
                        violationType: "Illegal parking",
                        latitude: 1.3240000009536743,
                        longitude: 101.30000305175781
                    }
                ];
                $scope.data = {
                    title: '',
                    type: 'enforcementLocations',
                    currentTab: '',
                    list: enforcementLocationList
                };
                directiveElement = getCompiledElement($scope);
                isolatedScope = directiveElement.isolateScope();
            });

            it('expect default sorting column to be set to address and order to be ascending', function () {
                expect(isolatedScope.misc.sortCol.colName).toEqual('name');
                expect(isolatedScope.misc.sortCol.order).toEqual(0);
            });

            it('expect records to be sorted in ascending order of address', function () {
                var enforcementLocationsNameRows = directiveElement[0].querySelectorAll('div.tblColumn.enforcementLocationNameLbl');
                expect(angular.element(enforcementLocationsNameRows[0]).text()).toEqual('Kallang Avenue');
                expect(angular.element(enforcementLocationsNameRows[1]).text()).toEqual('MG Road Crossing');
                expect(angular.element(enforcementLocationsNameRows[2]).text()).toEqual('SDF Crossing');
            });

            describe('traversing through sortable columns list', function () {
                var sortableColumnsCounter, sortableColumnsHeaders;
                var initializeSortableColumnHeaders = function () {
                    var enforcementLocationsColumnHeaders = [
                        {
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ENFORCEMENT_LOCATIONS.LOCATION_ID_LABEL',
                            class: 'enforcementLocationIdLbl',
                            attrName: 'id'
                        },
                        {
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ENFORCEMENT_LOCATIONS.NAME_LABEL',
                            class: 'enforcementLocationNameLbl',
                            attrName: 'name'
                        },
                        {
                            hasSearch: true,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: true,
                            lbl: 'ENFORCEMENT_LOCATIONS.LOCATION_TYPE_LABEL',
                            class: 'enforcementLocationTypeLbl',
                            attrName: 'locationType'
                        },
                        {
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: false,
                            lbl: 'ENFORCEMENT_LOCATIONS.LATITUDE_LABEL',
                            class: 'enforcementLocationLatitudeLbl',
                            attrName: 'latitude'
                        },
                        {
                            hasSearch: false,
                            isSearchOpen: false,
                            searchTerm: '',
                            hasAscendingDescending: false,
                            lbl: 'ENFORCEMENT_LOCATIONS.LONGITUDE_LABEL',
                            class: 'enforcementLocationLongitudeLbl',
                            attrName: 'longitude'
                        }
                    ];
                    sortableColumnsCounter = 0;
                    sortableColumnsHeaders = [];
                    for (var i = 0, length = enforcementLocationsColumnHeaders.length; i < length; i++) {
                        if (enforcementLocationsColumnHeaders[i].hasAscendingDescending) {
                            sortableColumnsCounter++;
                            sortableColumnsHeaders.push(enforcementLocationsColumnHeaders[i]);
                        }
                    }
                }

                initializeSortableColumnHeaders();

                it('expect sorting icon to be displayed for sortable columns', function () {
                    var sortIconElements = directiveElement[0].querySelectorAll('div.headerContainer.headerLbl svg.icon-fill-arrow');
                    expect(sortIconElements.length).toEqual(sortableColumnsCounter);
                });

                sortableColumnsHeaders.forEach(function (header, index) {

                    it('when sorting column is set to ' + header.attrName, function () {
                        // Clear default sorting settings
                        isolatedScope.misc.sortCol.colName = '';
                        isolatedScope.misc.sortCol.order = 0;

                        // Set sorting column to header.attrName
                        var sortIconElement = directiveElement[0].querySelector('div.headerContainer.headerLbl.' + header.class + ' svg.icon-fill-arrow');
                        angular.element(sortIconElement).triggerHandler('click');

                        // Expect sorting column to be set to header.attrName in ascending order
                        expect(isolatedScope.misc.sortCol.colName).toEqual(header.attrName);
                        expect(isolatedScope.misc.sortCol.order).toEqual(0);

                        // When current sorting order is ascending and sorting icon is clicked                            
                        // Sorting order already set to ascending
                        // Trigger click of sorting icon
                        angular.element(sortIconElement).triggerHandler('click');
                        // Expect sorting order to be set to descending
                        expect(isolatedScope.misc.sortCol.order).toEqual(1);
                        // Expect records to be sorted in descending order of header.attrName
                        var enforcementLocationsEventAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.'+header.class);
                        var orderedEnforcementLocationsList = [];
                        for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                            orderedEnforcementLocationsList.push({});
                            for (var key in isolatedScope.data.list[i]) {
                                if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                    orderedEnforcementLocationsList[i][key] = isolatedScope.data.list[i][key]
                                }
                            }
                        }
                        orderedEnforcementLocationsList = $filter('orderBy')(orderedEnforcementLocationsList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                        for (var i = 0, j = 0, length = orderedEnforcementLocationsList.length; i < length; i++, j++) {
                            expect(angular.element(enforcementLocationsEventAttrRows[j]).text()).toEqual(orderedEnforcementLocationsList[i][header.attrName].toString());
                        }

                        // When current sorting order is descending and sorting icon is clicked                            
                        // Sorting order already set to descending
                        // Trigger click of sorting icon
                        angular.element(sortIconElement).triggerHandler('click');
                        // Expect sorting order to be set to ascending
                        expect(isolatedScope.misc.sortCol.order).toEqual(0);
                        // Expect records to be sorted in ascending order of header.attrName
                        enforcementLocationsEventAttrRows = directiveElement[0].querySelectorAll('div.tblColumn.'+header.class);
                        orderedEnforcementLocationsList = [];
                        for (var i = 0, length = isolatedScope.data.list.length; i < length; i++) {
                            orderedEnforcementLocationsList.push({});
                            for (var key in isolatedScope.data.list[i]) {
                                if (isolatedScope.data.list[i].hasOwnProperty(key)) {
                                    orderedEnforcementLocationsList[i][key] = isolatedScope.data.list[i][key]
                                }
                            }
                        }
                        orderedEnforcementLocationsList = $filter('orderBy')(orderedEnforcementLocationsList, isolatedScope.customOrderBy, isolatedScope.misc.sortCol.order);
                        for (var i = 0, j = 0, length = orderedEnforcementLocationsList.length; i < length; i++, j++) {
                            expect(angular.element(enforcementLocationsEventAttrRows[j]).text()).toEqual(orderedEnforcementLocationsList[i][header.attrName].toString());
                        }
                    });
                });

            });

        });

    });
});
