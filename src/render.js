'use strict';

const _ = require('lodash');

// Greeting page; the visitor's name is escaped by the `<%-` delimiter.
const greeting = _.template('<p>Hello <%- name %>!</p>');

function renderGreeting(name) {
  return greeting({ name });
}

module.exports = { renderGreeting };
