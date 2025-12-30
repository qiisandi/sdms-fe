FROM node:current-alpine

USER root
RUN apk add --update autoconf git curl
RUN npm install grunt -g