Since we are using SASS for styling the MEV project, here are few basic guidelines to help understand, implement and fix UI issues.

- The entire style for this project has been written with SASS
- The layout is following the CSS Flex model
- The style files are split into different files as required
- Colors are used from SASS variables defined
- The **layout.css.scss** file mainly styles the general layout
- The **base.css.scss** file defines common styles
- For all the icons, SVG sprite is being used and can be found at - **public/ng-assets/icons.svg**
- To use any icon sprite, 'xlink:href="{{::iconPath('icon-id', false)}}"' should be used
- All the icons are drawn with SVG <path> only and the appearances are controlled with CSS
- For displaying elements in a row layout, the generic class “flexAcross” can be used
- For displaying in a column layout, the generic class “flexDown” can be used
- The class naming conventions should be meaningful and follow camelCase styling
- For SVG support in IE11 we are using 'svgxuse','1.2.6' (https://github.com/Keyamoon/svgxuse)
