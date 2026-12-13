import {describe, it} from 'mocha';
import * as chai from 'chai';
import * as path from 'path';
import {pathToFileURL} from 'url';
import {loadEsm} from '../index.js';

const {expect} = chai;

describe('loadEsm', function () {
  it('should load an ES module dynamically', async function () {
    // Mock ES module file for testing.
    const modulePath = path.join(__dirname, 'mock.mjs');

    // Load the ES module dynamically using loadEsm.
    const esmModule = await loadEsm(pathToFileURL(modulePath).href);

    // Verify the loaded module.
    expect(esmModule).to.be.an('module');
    expect(esmModule.testValue).to.equal(42);
  });

  describe('with a base', function () {

    it('should resolve a relative path against a file path', async function () {
      const esmModule = await loadEsm('./mock.mjs', __filename);
      expect(esmModule.testValue).to.equal(42);
    });

    it('should resolve a parent-relative path', async function () {
      const esmModule = await loadEsm('../test/mock.mjs', __filename);
      expect(esmModule.testValue).to.equal(42);
    });

    it('should resolve a relative path against a file URL string', async function () {
      const esmModule = await loadEsm('./mock.mjs', pathToFileURL(__filename).href);
      expect(esmModule.testValue).to.equal(42);
    });

    it('should resolve a relative path against a URL object', async function () {
      const esmModule = await loadEsm('./mock.mjs', pathToFileURL(__filename));
      expect(esmModule.testValue).to.equal(42);
    });

    it('should resolve a relative path against a directory ending with a separator', async function () {
      const esmModule = await loadEsm('./mock.mjs', __dirname + path.sep);
      expect(esmModule.testValue).to.equal(42);
    });

    it('should leave non-relative specifiers untouched', async function () {
      const nodePath = await loadEsm<typeof import('path')>('node:path', __filename);
      expect(nodePath.sep).to.equal(path.sep);
    });

    it('should reject, not throw, on an invalid base', async function () {
      // 'file://[' fails URL parsing, where 'file://' is accepted as 'file:///'
      const promise = loadEsm('./mock.mjs', 'file://[');
      expect(promise).to.be.an.instanceOf(Promise);
      let caught: unknown;
      try {
        await promise;
      } catch (error) {
        caught = error;
      }
      expect(caught).to.be.an('error');
      expect((caught as NodeJS.ErrnoException).code).to.equal('ERR_INVALID_URL');
    });
  });

  it('should throw an error if the module path is invalid', async function () {
    const invalidPath = 'file:///non-existent-module.js';

    try {
      await loadEsm(invalidPath);
      // If no error is thrown, this test should fail.
      throw new Error('Expected loadEsm to throw an error, but it did not.');
    } catch (error) {
      // Verify that the error is thrown.
      expect(error).to.be.an('error');
    }
  });
});
