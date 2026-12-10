import test from 'node:test';
import assert from 'node:assert/strict';
import {isAuthKeyboardOpen} from '../src/lib/authViewport.ts';

test('detecta el teclado al reducirse el viewport mientras un campo tiene foco', () => {
  assert.equal(isAuthKeyboardOpen({baselineHeight: 844, visibleHeight: 510, hasFocusedField: true}), true);
});

test('no confunde la barra del navegador con el teclado', () => {
  assert.equal(isAuthKeyboardOpen({baselineHeight: 844, visibleHeight: 790, hasFocusedField: true}), false);
});

test('no marca el teclado abierto si el foco sale del formulario', () => {
  assert.equal(isAuthKeyboardOpen({baselineHeight: 844, visibleHeight: 510, hasFocusedField: false}), false);
});
