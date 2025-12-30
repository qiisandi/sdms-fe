/**
 * @ngdoc directive
 * @name tsMapPolygon
 * @module directives
 *
 * @requires $timeout
 * @requires commonService
 * @requires configHelper
 * @requires $compile
 *
 * @restrict A
 * @scope
 * @param {Boolean} zoomIn Contains true or false value to denote whether the map is to be zoomed in or not
 * @param {Boolean} drawFeatureEnabled Contains true or false value to denote whether the map should allow drawing or not
 * @param {string} geometryObj Contains coordinates for the polygon to draw on the map
 * @param {Boolean} editMode Contains true or false value to denote whether the resource whose polygon is shown is new or being edited
 *
 * @description
 * This directive supports drawing and display of polygons on a map.
 *
 * @usage
 *
 * ### How to use
 * The directive has to be configured with these pre-determined scope values corresponding to the page where the directive is to be shown.
 * e.g - `<div id="#" class="map" ts-map-polygon zoom-in="true" draw-feature-enabled="false" geometry-obj="{{coordsInfo}}" edit-mode="true"></div>`
 **/
(function() {
  "use strict";

  angular.module("directives").directive("tsMapPolygon", tsMapPolygon);

  tsMapPolygon.$inject = [
    "$timeout",
    "commonService",
    "configHelper",
    "$compile"
  ];

  /**
   * @ngdoc method
   * @name tsMapPolygon#tsMapPolygon
   *
   * @param {service} $timeout AngularJS's wrapper for `window.setTimeout`
   * @param {service} commonService Contains common utility service functions.
   * @param {service} configHelper Contains the configuration related to static data required for map like location types and job statuses
   *
   * @description
   * Defines the attribute directive `tsMapPolygon` to show the map and display/draw a polygon on a map
   *
   * @returns {Object} Object containing the directive definition for `tsMapPolygon`
   */
  function tsMapPolygon($timeout, commonService, configHelper, $compile) {
    return {
      restrict: "A",
      scope: {
        zoomIn: "@",
        drawFeatureEnabled: "@",
        geometryObj: "=",
        editMode: "@?"
      },
      link: function(scope, element, attr) {
        /* ======================================== Constants ================================================ */
        const SG_CENTER_LONGITUDE = 103.828733;
        const SG_CENTER_LATITUDE = 1.344011;
        const DEFAULT_ZOOM = 0;

        /* ======================================== Var ==================================================== */
        var polygonLayer, draw, ring, editModeFeature, modeFeature, baseLayer;
        var mapUniqueId = attr.id;
        var editMode = false;

        scope["container_" + mapUniqueId] = document.getElementById(
          mapUniqueId
        );
        scope.mapCenter = [SG_CENTER_LONGITUDE, SG_CENTER_LATITUDE];
        scope.baseLayerMode = "day";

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
         * @name tsMapPolygon#reset_polygon_drawing
         * @eventOf tsNewAssetForm
         * @eventType broadcast on scope
         *
         * @description
         * Clears the existing polygon drawn on the map, and sets `geometryObj` to a blank array. It calls `addInteraction()` method to add the interaction details in the map.
         */
        scope.$on("reset_polygon_drawing", function(event) {
          if (cmnSvc.isObjPresent(draw)) {
            polygonLayer.getSource().clear();
            scope.source.clear();
            scope["map_" + mapUniqueId].removeInteraction(draw);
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
         * @ngdoc event
         * @name tsMapPolygon#update_zone_info
         * @eventOf tsNewAssetForm
         * @eventType broadcast on scope
         *
         * @description
         * For use with zone polygon in MEV edit view.
         * Checks the map id and clears the map state and calls `drawPolygonInfo()` method with geometry data to plot the zone information.
         */
        scope.$on("update_zone_info", function(event, data) {
          if (cmnSvc.isObjPresent(data)) {
            if (mapUniqueId == "liveViewMap") {
              editMode = true;
              polygonLayer.getSource().clear();
              scope["map_" + mapUniqueId].removeInteraction(draw);
              drawPolygonInfo(data.geometry);
            }
          }
        });

        /**
         * @private
         * @ngdoc method
         * @name tsMapPolygon#setMapLayers
         *
         * @description
         * It defines the layers which will be used in our map.
         * - `baseLayer` defines the base layer as a Tile source
         * - `polygonLayer` defines the layer where the polygon is to be drawn with appropriate style settings
         *
         * @returns {Object} Oject containing the layers to be shown on the map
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

          polygonLayer = new ol.layer.Vector({
            source: scope.source,
            projection: cmnSvc.projection3414,
            style: new ol.style.Style({
              fill: new ol.style.Fill({
                color: "rgba(255, 255, 255, 0.2)"
              }),
              stroke: new ol.style.Stroke({
                color: "#3bdb00",
                width: 2
              })
            })
          });

          var layers = [baseLayer, polygonLayer];
          return layers;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapPolygon#addInteraction
         *
         * @description
         * It adds the `ol.interaction.Draw` interaction on the map and registers `drawend` events.
         */
        function addInteraction() {
          var maxPoints = 100;

          draw = new ol.interaction.Draw({
            source: scope.source,
            type: /** @type {ol.geom.GeometryType} */ ("Polygon"),
            maxPoints: maxPoints
          });
          draw.on("drawend", polygonDrawEnd);
          scope["map_" + mapUniqueId].addInteraction(draw);
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapPolygon#polygonDrawEnd
         *
         * @param {Object} evt Object containing details of event fired
         *
         * @description
         * It is called when the draw has been completed. It will set the active property of draw interaction to false and
         * removes the interaction, to disallow further drawing. It extracts the coordinate information drawn on the map to `geometryObj`.
         */
        function polygonDrawEnd(evt) {
          draw.setActive(false);
          var feature = evt.feature;
          var polygonCoordinateArray = [];
          var coordinates = feature.getGeometry().getCoordinates();
          for (var poly in coordinates) {
            for (var polyLatLon in coordinates[poly]) {
              polygonCoordinateArray.push(
                ol.proj.transform(
                  coordinates[poly][polyLatLon],
                  "EPSG:3414",
                  "EPSG:4326"
                )
              );
            }
          }
          scope.geometryObj = polygonCoordinateArray;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapPolygon#drawPolygonInfo
         *
         * @param {String} geometryInfo It contains the coordinates details for the polygon to be drawn
         *
         * @description
         * It draws the existing geometry polygon information on the map during edit mode or view mode.
         */
        function drawPolygonInfo(geometryInfo) {
            if (cmnSvc.isObjPresent(geometryInfo)) {
                if (geometryInfo.indexOf("POLYGON") > -1) {
                    geometryInfo = cmnSvc.formatCoordsVal(geometryInfo);
                }
                if (editMode && mapUniqueId == "liveViewMap") {
                    // Draw existing polygon info in edit zone modal
                    editMode = false;
                    editModeFeature = new ol.Feature({
                        geometry: new ol.geom.Polygon([geometryInfo])
                    });
                    scope.editVectorSourceForPolygon = new ol.source.Vector();
                    scope.editVectorSourceForPolygon.addFeature(editModeFeature);

                    if (scope.zoomIn) {
                        setTimeout(function () {
                            scope["map_" + mapUniqueId]
                                .getView()
                                .fit(
                                    scope.editVectorSourceForPolygon.getExtent(),
                                    scope["map_" + mapUniqueId].getSize()
                                );
                        }, 100);
                    }

                    polygonLayer = new ol.layer.Vector({
                        source: scope.editVectorSourceForPolygon,
                        style: new ol.style.Style({
                            fill: new ol.style.Fill({
                                color: "rgba(47, 47, 47, 0.53)"
                            }),
                            stroke: new ol.style.Stroke({
                                color: "#0080ff",
                                width: 2
                            })
                        })
                    });
                    scope.$parent.createZoneModule.$setDirty();
                    scope["map_" + mapUniqueId].addLayer(polygonLayer);
                } else if (mapUniqueId == "specialEventMap") {

                    // Draw existing polygon - zone in map below zone dropdown or special-event info in special-event form
                    modeFeature = new ol.Feature({
                        geometry: new ol.geom.Polygon([geometryInfo])
                    });

                    scope.vectorSourceForPolygon = new ol.source.Vector();
                    scope.vectorSourceForPolygon.addFeature(modeFeature);


                    draw.setActive(false);
                    if (scope.editMode == "true") {
                        if (scope.zoomIn) {
                            scope["map_" + mapUniqueId]
                                .getView()
                                .fit(
                                    scope.vectorSourceForPolygon.getExtent(),
                                    scope["map_" + mapUniqueId].getSize()
                                );
                        }
                        polygonLayer = new ol.layer.Vector({
                            source: scope.vectorSourceForPolygon,
                            style: new ol.style.Style({
                                fill: new ol.style.Fill({
                                    color: "rgba(47, 47, 47, 0.53)"
                                }),
                                stroke: new ol.style.Stroke({
                                    color: "#0080ff",
                                    width: 2
                                })
                            })
                        });
                        scope["map_" + mapUniqueId].addLayer(polygonLayer);
                    } else {
                        $timeout(function () {
                            polygonLayer = new ol.layer.Vector({
                                source: scope.vectorSourceForPolygon,
                                style: new ol.style.Style({
                                    fill: new ol.style.Fill({
                                        color: "rgba(255, 255, 255, 0.2)"
                                    }),
                                    stroke: new ol.style.Stroke({
                                        color: "#3bdb00",
                                        width: 2
                                    })
                                })
                            });
                            scope["map_" + mapUniqueId].addLayer(polygonLayer);
                        }, 100);
                    }
                }
            }
        }
        /**
         * @private
         * @ngdoc method
         * @name tsMapPolygon#createMap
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
         * @name tsMapPolygon#init
         *
         * @description
         * Initialization function for `tsMapPolygon` directive. It initialzes the base layer for the map and enables interactions if the `drawFeatureEnabled` param is set to true.
         * If the special event edit view is open, sets a watcher on the geometryObj to draw the event boundary, once the value is loaded.
         */
        function init() {
          createMap();
          if (scope.drawFeatureEnabled == "true") {
            addInteraction(); //This gives actions related to drawing a shape on a map
          }
          if (mapUniqueId == "specialEventMap") {
            var stopGeometryObjWatcher = scope.$watch(
                "geometryObj",
                function (newValue, oldValue) {
                    if (cmnSvc.isObjPresent(scope.geometryObj)) {
                        if (scope.editMode != "true" && !!newValue) {
                            drawPolygonInfo(cmnSvc.convertGeometry(newValue));
                        } else {
                            drawPolygonInfo(scope.geometryObj);
                        }
                        stopGeometryObjWatcher();
                    }
                },
                true
            );
          }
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
