"use strict";

module.exports = function (grunt) {
  require("time-grunt")(grunt);
  const sass = require("sass");
  const fs = require("fs");
  const serveStatic = require("serve-static");

  require("jit-grunt")(grunt, {
    useminPrepare: "grunt-usemin",
    ngtemplates: "grunt-angular-templates"
  });

  const appConfig = {
    app: require("./bower.json").appPath || "app",
    dist: "dist",
    temp: ".tmp",
    build: "build",
    config: "config"
  };

  const version = fs.readFileSync("./VERSION").toString();

  grunt.initConfig({
    aias: appConfig,

    watch: {
      bower: {
        files: ["bower.json"],
        tasks: ["wiredep"]
      },
      js: {
        files: ["<%= aias.app %>/scripts/**/*.js"],
        options: {
          livereload: "<%= connect.options.livereload %>"
        }
      },
      jsTest: {
        files: ["test/spec/**/*.js"],
        tasks: ["karma"]
      },
      styles: {
        files: ["<%= aias.app %>/stylesheets/**/*.{css,scss}"],
        tasks: ["copy:styles", "postcss"]
      },
      gruntfile: {
        files: ["Gruntfile.js"]
      },
      html: {
        files: ["<%= aias.app %>/**/*.html"],
        tasks: ["ngtemplates"]
      },
      livereload: {
        options: {
          livereload: "<%= connect.options.livereload %>"
        },
        files: [
          "<%= aias.app %>/**/*.html",
          ".tmp/styles/**/*.css",
          "<%= aias.app %>/images/**/*.{png,jpg,jpeg,gif,svg}"
        ]
      }
    },

    connect: {
      options: {
        port: 9000,
        hostname: "localhost",
        livereload: 35729
      },
      livereload: {
        options: {
          open: true,
          middleware: function (connect) {
            return [
              serveStatic(".tmp"),
              connect().use("/bower_components", serveStatic("./bower_components")),
              connect().use("/app/stylesheets", serveStatic("./app/stylesheets")),
              serveStatic(appConfig.app)
            ];
          }
        }
      },
      test: {
        options: {
          port: 9001,
          middleware: function (connect) {
            return [
              serveStatic(".tmp"),
              serveStatic("test"),
              connect().use("/bower_components", serveStatic("./bower_components")),
              serveStatic(appConfig.app)
            ];
          }
        }
      },
      dist: {
        options: {
          open: true,
          base: "<%= aias.dist %>"
        }
      }
    },

    clean: {
      dist: [".tmp", "<%= aias.dist %>/**/*", "!<%= aias.dist %>/.git**/*"],
      server: ".tmp",
      build: ["<%= aias.build %>/**/*"]
    },

    postcss: {
      options: {
        processors: [require("autoprefixer")()]
      },
      server: {
        options: { map: true },
        files: [{
          expand: true,
          cwd: ".tmp/stylesheets/",
          src: "**/*.css",
          dest: ".tmp/stylesheets/"
        }]
      },
      dist: {
        files: [{
          expand: true,
          cwd: ".tmp/stylesheets/",
          src: "**/*.css",
          dest: ".tmp/stylesheets/"
        }]
      }
    },

    wiredep: {
      app: {
        src: ["<%= aias.app %>/index.html"],
        ignorePath: /\.\.\//
      },
      dev: {
        src: ["<%= aias.temp %>/index.html"],
        ignorePath: /\.\.\//
      },
      test: {
        devDependencies: true,
        src: "<%= karma.unit.configFile %>",
        ignorePath: /\.\.\//,
        fileTypes: {
          js: {
            block: /(([\s\t]*)\/{2}\s*?bower:\s*?(\S*))(\n|\r|.)*?(\/{2}\s*endbower)/gi,
            detect: { js: /'(.*\.js)'/gi },
            replace: { js: "'{{filePath}}'," }
          }
        }
      }
    },

    filerev: {
      dist: {
        src: [
          "<%= aias.dist %>/scripts/**/*.js",
          "<%= aias.dist %>/styles/**/*.css"
        ]
      }
    },

    useminPrepare: {
      html: "<%= aias.app %>/index.html",
      options: {
        dest: "<%= aias.dist %>",
        flow: {
          html: {
            steps: {
              js: ["concat"],
              css: ["cssmin"]
            }
          }
        }
      }
    },

    useminPrepareProd: {
      html: "<%= aias.app %>/index.html",
      options: {
        dest: "<%= aias.dist %>",
        flow: {
          html: {
            steps: {
              js: ["concat", "uglify"],
              css: ["cssmin"]
            },
            post: {
              js: [
                {
                  name: "concat",
                  createConfig: (ctx) => {
                    ctx.options.generated.options = { sourceMap: false };
                  }
                },
                {
                  name: "uglify",
                  createConfig: (ctx) => {
                    ctx.options.generated.options = {
                      sourceMap: false
                    };
                  }
                }
              ]
            }
          }
        }
      }
    },

    usemin: {
      html: ["<%= aias.dist %>/**/*.html"],
      css: ["<%= aias.dist %>/styles/**/*.css"],
      js: ["<%= aias.dist %>/scripts/**/*.js"],
      options: {
        assetsDirs: [
          "<%= aias.dist %>",
          "<%= aias.dist %>/images",
          "<%= aias.dist %>/styles"
        ],
        patterns: {
          js: [[/(images\/[^''""]*\.(png|jpg|jpeg|gif|svg))/g, "Replacing image refs"]]
        }
      }
    },

    htmlmin: {
      dist: {
        options: {
          collapseWhitespace: true,
          continueOnParseError: true
        },
        files: [{
          expand: true,
          cwd: "<%= aias.dist %>",
          src: ["*.html"],
          dest: "<%= aias.dist %>"
        }]
      }
    },

    ngtemplates: {
      dist: {
        cwd: "<%= aias.app %>",
        src: "views/**/*.html",
        dest: "<%= aias.app %>/scripts/templateCache.js",
        options: {
          module: "templates",
          usemin: "scripts/scripts.js"
        }
      }
    },

    ngAnnotate: {
      dist: {
        files: [{
          expand: true,
          cwd: ".tmp/concat/scripts",
          src: "*.js",
          dest: ".tmp/concat/scripts"
        }]
      }
    },

    copy: {
      options: {
        noProcess: ["**/*.{png,gif,jpg,ico,psd}"]
      },
      dist: {
        files: [
          {
            expand: true,
            dot: true,
            cwd: "<%= aias.app %>",
            dest: "<%= aias.dist %>",
            src: ["*.{ico,png,txt,svg}", "*.html"]
          },
          {
            expand: true,
            cwd: "public",
            dest: "<%= aias.dist %>",
            src: ["**"]
          },
          {
            expand: true,
            cwd: "<%= aias.app %>/fonts",
            dest: "<%= aias.dist %>/fonts",
            src: ["**"]
          }
        ]
      },
      styles: {
        expand: true,
        cwd: "<%= aias.app %>/stylesheets",
        dest: ".tmp/stylesheets/",
        src: "**/*.css"
      },
      dev: {
        files: [
          {
            expand: true,
            dot: true,
            cwd: "<%= aias.app %>",
            dest: "<%= aias.temp %>",
            src: ["*.{ico,png,txt,svg}", "*.html"]
          },
          {
            expand: true,
            cwd: "public",
            dest: "<%= aias.temp %>",
            src: ["**"]
          },
          {
            expand: true,
            cwd: "<%= aias.app %>/fonts",
            dest: "<%= aias.temp %>/fonts",
            src: ["**"]
          }
        ]
      }
    },

    concurrent: {
      server: ["copy:styles"],
      test: ["copy:styles"],
      dist: ["copy:styles"]
    },

    karma: {
      unit: {
        configFile: "test/karma.conf.js",
        singleRun: true
      },
      continuous: {
        configFile: "test/karma.conf.js",
        singleRun: true,
        browsers: ["ChromeHeadlessNoSandbox"]
      }
    },

    sass: {
      options: {
        implementation: sass,
        sourceMap: false
      },
      dist: {
        files: [{
          expand: true,
          cwd: "<%= aias.app %>",
          src: ["**/*.scss"],
          dest: "<%= aias.app %>/",
          ext: ".css"
        }]
      }
    },

    envpreprocess: {
      dev: {
        files: { src: "config/env.json" },
        options: {
          replacePath: ["<%= aias.temp %>/**/*.{html,js}"],
          environment: "dev"
        }
      },
      stage: {
        files: { src: "config/env.json" },
        options: {
          replacePath: ["<%= aias.dist %>/**/*.{html,js}"],
          environment: "stage"
        }
      },
      prod: {
        files: { src: "config/env.json" },
        options: {
          replacePath: ["<%= aias.dist %>/**/*.{html,js}"],
          environment: "prod"
        }
      }
    },

    war: {
      generate: {
        options: {
          war_dist_folder: "<%= aias.build %>",
          war_name: "sdms-" + version,
          webxml_welcome: "index.html",
          webxml_display_name: "sdms"
        },
        files: [
          { expand: true, cwd: "<%= aias.dist %>", src: ["**"], dest: "" },
          { expand: true, cwd: "<%= aias.config %>", src: ["**/*.MF"], dest: "META-INF/", ext: ".MF" },
          { expand: true, cwd: "<%= aias.config %>", src: ["**/*.xml"], dest: "WEB-INF/", ext: ".xml" },
          { expand: true, cwd: "<%= aias.config %>", src: ["!backup/**"], dest: "WEB-INF/", ext: ".xml" }
        ]
      }
    }
  });

  grunt.loadNpmTasks("grunt-sass");
  grunt.loadNpmTasks("grunt-envpreprocess");

  grunt.registerTask("build-sass", ["sass"]);

  grunt.registerTask("build-dev", [
    "build-sass",
    "build",
    "envpreprocess:dev",
    "clean:build",
    "war"
  ]);

  grunt.registerTask("build-stage", [
    "build-sass",
    "build",
    "envpreprocess:stage",
    "clean:build",
    "war"
  ]);

  grunt.registerTask("useminPrepareProd", function () {
    grunt.config.set("useminPrepare", grunt.config("useminPrepareProd"));
    grunt.task.run("useminPrepare");
  });

  grunt.registerTask("build-prod", [
    "build-sass",
    "clean:dist",
    "prod",
    "envpreprocess:prod",
    "clean:build",
    "war"
  ]);

  grunt.registerTask("serve", function (target) {
    if (target === "dist") {
      return grunt.task.run([
        "build",
        "envpreprocess:dev",
        "connect:dist:keepalive"
      ]);
    }

    grunt.task.run([
      "clean:server",
      "copy:dev",
      "wiredep:dev",
      "concurrent:server",
      "postcss:server",
      "envpreprocess:dev",
      "connect:livereload",
      "watch"
    ]);
  });

  grunt.registerTask("server", function (target) {
    grunt.log.warn("The `server` task has been deprecated. Use `grunt serve` instead.");
    grunt.task.run(["serve:" + target]);
  });

  const testTarget = grunt.option("testmode") || "unit";
  grunt.registerTask("test", [
    "clean:server",
    "envpreprocess:dev",
    "wiredep",
    "concurrent:test",
    "postcss",
    "connect:test",
    "karma:" + testTarget
  ]);

  grunt.registerTask("build", [
    "clean:dist",
    "wiredep:app",
    "useminPrepare",
    "concurrent:dist",
    "postcss",
    "ngtemplates",
    "concat",
    "ngAnnotate",
    "copy:dist",
    "cssmin",
    "filerev",
    "usemin",
    "htmlmin"
  ]);

  grunt.registerTask("prod", [
    "clean:dist",
    "wiredep:app",
    "useminPrepareProd",
    "concurrent:dist",
    "postcss",
    "ngtemplates",
    "concat",
    "ngAnnotate",
    "copy:dist",
    "cssmin",
    "uglify",
    "filerev",
    "usemin",
    "htmlmin"
  ]);

  grunt.registerTask("default", ["test", "build"]);
};
