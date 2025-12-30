/**
 * @ngdoc directive
 * @name tsMapPoint
 * @module directives
 *
 * @requires $timeout
 * @requires commonService
 * @requires configHelper
 * @requires translationHelper
 * @requires $translate
 * @requires $compile
 *
 * @restrict A
 * @scope
 * @param {Boolean} zoomIn Contains true or false value to denote whether the map is to be zoomed in or not
 * @param {Boolean} drawFeatureEnabled Contains true or false value to denote whether the map should allow drawing or not
 * @param {string} geometryObj Contains coordinates for the point to draw on the map
 * @param {Boolean} editMode Contains true or false value to denote whether the resource whose point is to be shown is being edited or not
 * @param {Function} updateCoordsValue Contains function reference from parent controller to update the list of locations
 * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
 * @param {Object} $translate Built in service by Angular to provide language support
 *
 * @description
 * This directive supports drawing and display of points on a map.
 *
 * @usage
 *
 * ### How to use
 * The directive has to be configured with these pre-determined scope values corresponding to the page where the directive is to be shown.
 * e.g - `<div id="#" class="map" ts-map-point zoom-in="true" draw-feature-enabled="true" geometry-obj="coordinateInfo" update-coords-value="getCoordsVal"></div>`
 **/
(function() {
  "use strict";

  angular.module("directives").directive("tsMapPoint", tsMapPoint);

  tsMapPoint.$inject = [
    "$timeout",
    "commonService",
    "configHelper",
    "translationHelper",
    "$translate",
    "$compile"
  ];

  /**
   * @ngdoc method
   * @name tsMapPoint#tsMapPoint
   *
   * @param {service} $timeout AngularJS's wrapper for `window.setTimeout`
   * @param {service} commonService Contains common utility service functions.
   * @param {service} configHelper Contains the configuration related to static data required for map like location types and job statuses
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   *
   * @description
   * Defines the attribute directive `tsMapPoint` to show the map and display/draw a point on a map
   *
   * @returns {Object} Object containing the directive definition for `tsMapPoint`
   */
  function tsMapPoint(
    $timeout,
    commonService,
    configHelper,
    translationHelper,
    $translate,
    $compile
  ) {
    return {
      restrict: "A",
      scope: {
        zoomIn: "@",
        drawFeatureEnabled: "@",
        geometryObj: "=?",
        editMode: "@?",
        updateCoordsValue: "&?"
      },
      link: function(scope, element, attr) {
        /* ======================================== Constants ================================================ */
        const SG_CENTER_LONGITUDE = 103.828733;
        const SG_CENTER_LATITUDE = 1.344011;
        const DEFAULT_ZOOM = 0;

        /* ======================================== Var ==================================================== */
        var pointLayer,
          pointFromCoordsLayer,
          draw,
          ring,
          editModeFeature,
          modeFeature,
          baseLayer;
        var mapUniqueId = attr.id;
        var mapStyleObj = new ol.style.Style({
          fill: new ol.style.Fill({
            color: "rgba(255, 255, 255, 0.2)"
          }),
          stroke: new ol.style.Stroke({
            color: "#ffcc33",
            width: 2
          }),
          image: new ol.style.Circle({
            radius: 7,
            fill: new ol.style.Fill({
              color: "#e600d2"
            })
          })
        });
        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );

        scope.baseLayerMode = "day";
        scope["container_" + mapUniqueId] = document.getElementById(
          mapUniqueId
        );
        scope.mapCenter = [SG_CENTER_LONGITUDE, SG_CENTER_LATITUDE];

        scope.view = new ol.View({
          projection: commonService.projection3414,
          resolutions: configHelper.map.resolutions,
          zoom: DEFAULT_ZOOM,
          minZoom: configHelper.map.minZoom,
          maxZoom: configHelper.map.maxZoom
        });

        /* ======================================== Services =============================================== */
        var cmnSvc = commonService;

        /* ======================================== Public Methods ========================================= */

        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc event
         * @name tsMapPoint#reset_point_drawing
         * @eventOf tsNewAssetForm
         * @eventType broadcast on scope
         *
         * @description
         * Clears the existing point drawn on the map, and sets `geometryObj` to a blank array. It calls `addInteraction()` method to add the interaction details on the map.
         */
        scope.$on("reset_point_drawing", function(event) {
          if (cmnSvc.isObjPresent(draw)) {
            scope.updateCoordsValue()([]);
            resetDraw();
            scope.geometryObj = [];
            scope.view.setCenter(
              ol.proj.transform(scope.mapCenter, "EPSG:4326", "EPSG:3414")
            );
            scope.view.setZoom(DEFAULT_ZOOM);
            addInteraction();
          }
        });

        /**
         * @private
         * @ngdoc method
         * @name tsMapPoint#resetDraw
         *
         * @description
         * It resets the drawn point from the map.
         */
        function resetDraw() {
          pointLayer.getSource().clear();
          scope.source.clear();
          if (!!pointFromCoordsLayer) {
            pointFromCoordsLayer.getSource().clear();
          }
          scope["map_" + mapUniqueId].removeInteraction(draw);
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapPoint#drawPointInfo
         *
         * @param {Array} geometryInfo Contains the co-ordinate information
         *
         * @description
         * It draws the co-ordinate information passed as an argument on the map.
         */
        function drawPointInfo(geometryInfo) {
          if (cmnSvc.isObjPresent(geometryInfo)) {
            //Remove existing interaction
            scope["map_" + mapUniqueId].removeInteraction(draw);

            modeFeature = new ol.Feature({
              geometry: new ol.geom.Point(
                ol.proj.transform(
                  [
                    Number(Number(geometryInfo[0]).toFixed(6)),
                    Number(Number(geometryInfo[1]).toFixed(6))
                  ],
                  "EPSG:4326",
                  "EPSG:3414"
                )
              )
            });

            scope.vectorSourceForPoint = new ol.source.Vector();
            scope.vectorSourceForPoint.addFeature(modeFeature);

            if (scope.zoomIn) {
              scope["map_" + mapUniqueId]
                .getView()
                .fit(
                  scope.vectorSourceForPoint.getExtent(),
                  scope["map_" + mapUniqueId].getSize()
                );
            }

            pointFromCoordsLayer = new ol.layer.Vector({
              source: scope.vectorSourceForPoint,
              style: mapStyleObj
            });
            scope["map_" + mapUniqueId].addLayer(pointFromCoordsLayer);
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapPoint#setMapLayers
         *
         * @description
         * It defines the layers which will be used in our map.
         * - `baseLayer` defines the base layer as a Tile source
         * - `pointLayer` defines the layer where the point is to be drawn with appropriate style settings
         *
         * @returns {Array} Array containing the layers to be shown on the map
         */
        function setMapLayers() {
          baseLayer = new ol.layer.Tile({
            title: "OSM",
            type: "base",
            visible: true,
            projection: cmnSvc.projection3414,
            source: cmnSvc.getMapBaseLayer(scope.baseLayerMode)
          });

          scope.source = new ol.source.Vector({
            wrapX: false
          });

          pointLayer = new ol.layer.Vector({
            projection: cmnSvc.projection3414,
            source: scope.source,
            style: mapStyleObj
          });

          var layers = [baseLayer, pointLayer];
          return layers;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapPoint#addInteraction
         *
         * @description
         * It adds the `ol.interaction.Draw` interaction on the map and registers `drawend` events.
         */
        function addInteraction() {
          var maxPoints = 1;
          var singaporeGeoJsonFeature = new ol.format.GeoJSON()
            .readFeatures(singaporeGeoJson)[0]
            .getGeometry();
          draw = new ol.interaction.Draw({
            source: pointLayer.getSource(),
            type: /** @type {ol.geom.GeometryType} */ ("Point"),
            maxPoints: maxPoints
          });
          draw.on("drawend", function(evt) {
            var feature = evt.feature;
            var coords = ol.proj.transform(
              feature.getGeometry().getCoordinates(),
              "EPSG:3414",
              "EPSG:4326"
            );

            if (singaporeGeoJsonFeature.intersectsExtent(coords)) {
              scope.updateCoordsValue()(coords);
              draw.setActive(false);
            } else {
              var dataObj = {
                msgList: [
                  currentLangObj.CREATE_LOCATION.MODAL
                    .LOCATION_BOUNDARY_EXCEPTION_MSG
                ]
              };
              cmnSvc.openModal("information", undefined, dataObj);
              $timeout(function() {
                pointLayer.getSource().clear();
                scope.source.clear();
                if (!!pointFromCoordsLayer) {
                  pointFromCoordsLayer.getSource().clear();
                }
              }, 200);
            }
          });
          scope["map_" + mapUniqueId].addInteraction(draw);
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapPoint#createMap
         *
         * @description
         * It initializes the base map with config parameters.
         */
        function createMap() {
          var olmap = document.getElementById("olmap" + mapUniqueId);
          if (olmap == null) {
            angular
              .element(scope["container_" + mapUniqueId])
              .append(
                $compile(
                  "<div ng-class=\"{'night':baseLayerMode=='night'}\" id=\"olmap" +
                    mapUniqueId +
                    '" class="fill"></div>'
                )(scope)
              );

            // angular.element(scope['container_' + mapUniqueId]).append($compile(
            //     '<div class="routeProjection"><span class="routeProjectionOption mapViewMode" ng-class="{\'active\':baseLayerMode==\'night\'}" ng-click="baseLayerMode==\'day\'?baseLayerMode=\'night\':baseLayerMode=\'day\'"><svg class="icon icon-night-mode"><use xlink:href="{{::$root.iconPath(\'icon-night-mode\', false)}}"></use></svg></span></div>'
            // )(scope));
          }

          scope["map_" + mapUniqueId] = new ol.Map({
            target: "olmap" + mapUniqueId,
            controls: ol.control
              .defaults({
                attribution: false
              })
              .extend([
                new ol.control.ScaleLine(),
                new ol.control.MousePosition({
                  coordinateFormat: ol.coordinate.createStringXY(4),
                  projection: "EPSG:4326"
                })
              ]),
            interactions: ol.interaction
              .defaults({
                altShiftDragRotate: false,
                dragPan: true,
                rotate: false
              })
              .extend([
                new ol.interaction.DragPan({
                  kinetic: null
                })
              ]),
            layers: [
              new ol.layer.Group({
                title: "Base maps",
                layers: setMapLayers()
              })
            ],
            view: scope.view
          });

          scope.view.setCenter(
            ol.proj.transform(scope.mapCenter, "EPSG:4326", "EPSG:3414")
          );
          scope.view.setZoom(DEFAULT_ZOOM);
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapPoint#init
         *
         * @description
         * Initialization function for `tsMapPoint` directive. It initialzes the base layer for the map and enables interactions if the `drawFeatureEnabled` param is set to true.
         * It sets a watcher on the geometryObj to draw the event boundary, once the value is loaded.
         */
        function init() {
          createMap();
          if (scope.drawFeatureEnabled.toString() == "true") {
            addInteraction(); //This gives actions related to drawing a point on a map
          }
          var stopGeometryObjWatcher = scope.$watch(
            "geometryObj",
            function(newValue, oldValue) {
              if (cmnSvc.isObjPresent(scope.geometryObj)) {
                resetDraw();
                drawPointInfo(scope.geometryObj);
              }
            },
            true
          );

          var stopBaseLayerModeWatcher = scope.$watch(
            "baseLayerMode",
            function(newValue, oldValue) {
              if (!angular.equals(newValue, oldValue)) {
                baseLayer.setSource(
                  cmnSvc.getMapBaseLayer(scope.baseLayerMode)
                );
              }
            },
            true
          );
        }

        init();
      }
    };
  }
})();
