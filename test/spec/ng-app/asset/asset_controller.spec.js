'use strict';

describe('assetController', function () {

    /* ======================================== App module definition  ==================================================== */
    beforeEach(module('app'));

    /* ======================================== Injection var definition  ==================================================== */
    var $injector, sessionSvc, cmnSvc, assetSvc, $q, $rootScope, $controller, vm;

    /* ======================================== Global var definition  ==================================================== */
    var mevsList, fieldOperatorsList, ehtsList, pairsList;

    /* ======================================== Service & other modules definitions  ==================================================== */
    beforeEach(function () {

        module(function ($provide) {

            $provide.service('sessionService', function() {

                var stateObj = {
                    leftMenuItems: [],
                    leftSideMenuStates: {},
                    toOpenTab: {}
                }
                
                var userData = {
                    loginId: 'dispatcher0-ura',
                    sessionExpireTime: 0,
                    companyId: 1,
                    companyAcronym: 'lta',
                    username: 'dispatcher0-ura',
                    name: 'Dispatcher',
                    handphoneNumber: '65-98765432',
                    roles: {},
                    ws_config: {},
                    permissions: {
                        create: true,
                        pairDelete: true
                    }
                }
                
                var getStateObj = jasmine.createSpy('getStateObj').and.callFake(function() {
                    return stateObj;
                });

                var authenticateSession = jasmine.createSpy('authenticateSession').and.callFake(function() {
                });

                var isUserLoggedIn = jasmine.createSpy('isUserLoggedIn').and.callFake(function() {
                    return true;
                })

                return {
                    userData: userData,
                    getStateObj: getStateObj,
                    authenticateSession: authenticateSession,
                    isUserLoggedIn: isUserLoggedIn
                };
            });
            
            $provide.service('commonService', function () {

                var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                    if (obj == null || obj == undefined)
                        return false;
                    else
                        return true;
                });

                var loadingMode = jasmine.createSpy('loadingMode').and.callThrough();

                return {
                    isObjPresent: isObjPresent,
                    loadingMode: loadingMode
                };
            });

            $provide.service('assetService', function ($q) {

                var getMevsSvc = jasmine.createSpy('getMevsSvc').and.callFake(function () {
                    return $q.when(mevsList);
                });

                var getFieldOperatorsSvc = jasmine.createSpy('getFieldOperatorsSvc').and.callFake(function () {
                    return $q.when(fieldOperatorsList);
                });

                var getEhtsSvc = jasmine.createSpy('getEhtsSvc').and.callFake(function () {
                    return $q.when(ehtsList);
                });

                var getPairsSvc = jasmine.createSpy('getPairsSvc').and.callFake(function () {
                    return $q.when(pairsList);
                });

                return {
                    getMevsSvc: getMevsSvc,
                    getFieldOperatorsSvc: getFieldOperatorsSvc,
                    getEhtsSvc: getEhtsSvc,
                    getPairsSvc: getPairsSvc
                };
            });
        });

        module('asset');
    });

    /* ======================================== Injector definition  ==================================================== */
    beforeEach(inject(function (_$injector_) {
        $injector = _$injector_;
    }));

    /* ======================================== Dependency injections & spies setup  ==================================================== */
    beforeEach(function (done) {
        sessionSvc = $injector.get('sessionService');
        assetSvc = $injector.get('assetService');
        cmnSvc = $injector.get('commonService');
        $q = $injector.get('$q');
        $rootScope = $injector.get('$rootScope');
        $controller = $injector.get('$controller');

        vm = $controller('assetController', {
            $scope: $rootScope.$new(),
        });
        spyOn(vm, 'switchView').and.callThrough();
        $rootScope.$digest();

        done();
    });

    /* ======================================== Specs  ==================================================== */
    describe('switchView', function () {

        it('expect switchView to be defined', function () {
            expect(vm.switchView).toBeDefined();
        });

        it('expect controller properties to be have been initialized with mev info', function (done) {
            expect(vm.misc.dataTableObj.titleList).toEqual(['ASSETS.MEV.MEV_LABEL']);
            expect(vm.misc.dataTableObj.currentTab).toEqual('allMevs');
            done();
        })

        describe('when key is allMevs', function () {

            it('expect to add mev label to titleList', function (done) {
                vm.switchView('allMevs');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.titleList).toEqual(['ASSETS.MEV.MEV_LABEL']);
                done();
            });

            it('expect to set currentTab to allMevs', function (done) {
                vm.switchView('allMevs');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.currentTab).toEqual('allMevs');
                done();
            });

            it('expect to call getMevsSvc', function (done) {
                vm.switchView('allMevs');
                $rootScope.$digest();
                expect(assetSvc.getMevsSvc).toHaveBeenCalled();
                done();
            });

            it('expect to call populate vm.misc.dataTableObj.list with mevs list', function (done) {
                mevsList = [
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
                var expectedResponse = [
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
                vm.switchView('allMevs');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.list).toEqual(expectedResponse);
                done();
            });

        });

        describe('when key is allFieldOperators', function () {

            it('expect to add field operator label to titleList', function (done) {
                vm.switchView('allFieldOperators');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.titleList).toEqual(['ASSETS.FIELD_OPERATOR.FIELD_OPERATOR_LABEL']);
                done();

            });

            it('expect to set currentTab to allFieldOperators', function (done) {
                vm.switchView('allFieldOperators');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.currentTab).toEqual('allFieldOperators');
                done();

            })

            it('expect to call getFieldOperatorSvc', function (done) {
                vm.switchView('allFieldOperators');
                $rootScope.$digest();
                expect(assetSvc.getFieldOperatorsSvc).toHaveBeenCalled();
                done();

            })

            it('expect to populate vm.misc.dataTableObj.list with field operators list', function (done) {
                fieldOperatorsList = [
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
                var expectedResponse = [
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
                vm.switchView('allFieldOperators');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.list).toEqual(expectedResponse);
                done();
            });

        });

        describe('when key is allEhts', function () {

            it('expect to add eht label to titleList', function (done) {
                vm.switchView('allEhts');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.titleList).toEqual(['ASSETS.EHT.EHT_LABEL']);
                done();

            });

            it('expect to set currentTab to allEhts', function (done) {
                vm.switchView('allEhts');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.currentTab).toEqual('allEhts');
                done();

            })

            it('expect to call getEhtsSvc', function (done) {
                vm.switchView('allEhts');
                $rootScope.$digest();
                expect(assetSvc.getEhtsSvc).toHaveBeenCalled();
                done();

            })

            it('expect to populate vm.misc.dataTableObj.list with ehts list', function (done) {
                ehtsList = [
                    {
                        id: 1,
                        name: "EHT1001",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                        status: true,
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
                        mev: {},
                        index: 2
                    }
                ];
                var expectedResponse = [
                    {
                        id: 1,
                        name: "EHT1001",
                        imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                        status: true,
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
                        mev: {},
                        index: 2
                    }
                ];
                vm.switchView('allEhts');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.list).toEqual(expectedResponse);
                done();
            });

        });

        describe('when key is allPairs', function () {

            it('expect to add pair label to titleList', function (done) {
                vm.switchView('allPairs');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.titleList).toEqual(['ASSETS.PAIR.PAIR_LABEL']);
                done();

            });

            it('expect to set currentTab to allPairs', function (done) {
                vm.switchView('allPairs');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.currentTab).toEqual('allPairs');
                done();

            })

            it('expect to call getPairsSvc', function (done) {
                vm.switchView('allPairs');
                $rootScope.$digest();
                expect(assetSvc.getPairsSvc).toHaveBeenCalled();
                done();

            })

            it('expect to populate vm.misc.dataTableObj.list with pairs list', function (done) {
                pairsList = [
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
                        eht: {},
                        startDate: "2016-11-22",
                        endDate: "2016-11-22",
                        index: 1
                    }
                ];
                var expectedResponse = [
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
                        eht: {},
                        startDate: "2016-11-22",
                        endDate: "2016-11-22",
                        index: 1
                    }
                ];
                vm.switchView('allPairs');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.list).toEqual(expectedResponse);
                done();
            });

        });

        describe('when key is not in ["allMevs","allFieldOperators","allEhts","allPairs"', function () {

            it('expect properties to not be overwritten', function () {
                var originalTitleList = vm.misc.dataTableObj.titleList;
                var originalCurrentTab = vm.misc.dataTableObj.currentTab;
                var originalList = vm.misc.dataTableObj.list;

                vm.switchView('invalidKey');
                $rootScope.$digest();
                expect(vm.misc.dataTableObj.titleList).toEqual(originalTitleList);
                expect(vm.misc.dataTableObj.currentTab).toEqual(originalCurrentTab);
                expect(vm.misc.dataTableObj.list).toEqual(originalList);
            });

        });

    });

    describe('refresh', function () {

        it('expect refresh to be defined', function () {
            expect(vm.refresh).toBeDefined();
        });

        describe('when currentTab is mevs', function () {

            it('expect to call switchView with allMevs', function (done) {
                vm.misc.dataTableObj.currentTab = 'allMevs';
                vm.refresh();
                $rootScope.$digest();
                expect(vm.switchView).toHaveBeenCalledWith('allMevs');
                done();
            });

        });

        describe('when currentTab is field operators', function () {

            it('expect to call switchView with allFieldOperators', function (done) {
                vm.misc.dataTableObj.currentTab = 'allFieldOperators';
                vm.refresh();
                $rootScope.$digest();
                expect(vm.switchView).toHaveBeenCalledWith('allFieldOperators');
                done();
            });

        });

        describe('when currentTab is ehts', function () {

            it('expect to call switchView with allEhts', function (done) {
                vm.misc.dataTableObj.currentTab = 'allEhts';
                vm.refresh();
                $rootScope.$digest();
                expect(vm.switchView).toHaveBeenCalledWith('allEhts');
                done();
            });

        });

        describe('when currentTab is pairs', function () {

            it('expect to call switchView with allPairs', function (done) {
                vm.misc.dataTableObj.currentTab = 'allPairs';
                vm.refresh();
                $rootScope.$digest();
                expect(vm.switchView).toHaveBeenCalledWith('allPairs');
                done();
            });

        });

    });

});
