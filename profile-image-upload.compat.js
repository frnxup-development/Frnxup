/*
 * Frnxup profile-photo upload compatibility helper.
 * Converts oversized or storage-incompatible browser-decodable profile images
 * to a compact JPEG before they reach Supabase Storage. Other upload types are
 * left untouched. Written in ES5 syntax for older mobile browsers.
 */
(function (window, document) {
  'use strict';
  var FX = window.FX;
  if (!FX || typeof FX.upload !== 'function' || FX.__profileImageUploadCompat) return;

  var originalUpload = FX.upload;
  var allowedTypes = { 'image/jpeg': true, 'image/png': true, 'image/webp': true, 'image/gif': true };
  var limits = { avatars: 5 * 1024 * 1024, covers: 12 * 1024 * 1024 };
  var targets = { avatars: 4.5 * 1024 * 1024, covers: 10.5 * 1024 * 1024 };

  function revoke(url) {
    try { window.URL.revokeObjectURL(url); } catch (_) {}
  }

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url;
      try { url = window.URL.createObjectURL(file); }
      catch (_) { reject(new Error('This browser could not read the selected photo. Please choose a JPG, PNG or WebP image.')); return; }
      var image = new window.Image();
      image.onload = function () {
        revoke(url);
        if (!image.naturalWidth || !image.naturalHeight) {
          reject(new Error('The selected photo could not be decoded. Please choose a JPG, PNG or WebP image.'));
          return;
        }
        resolve(image);
      };
      image.onerror = function () {
        revoke(url);
        reject(new Error('This photo format is not supported by your browser. Please choose JPG, PNG or WebP, then try again.'));
      };
      image.src = url;
    });
  }

  function makeFile(blob, name) {
    try { return new window.File([blob], name, { type: 'image/jpeg', lastModified: new Date().getTime() }); }
    catch (_) {
      blob.name = name;
      blob.lastModified = new Date().getTime();
      return blob;
    }
  }

  function canvasBlob(canvas, quality) {
    return new Promise(function (resolve, reject) {
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (blob) resolve(blob);
          else reject(new Error('Frnxup could not prepare this image. Please choose another photo.'));
        }, 'image/jpeg', quality);
        return;
      }
      try {
        var data = canvas.toDataURL('image/jpeg', quality).split(',')[1];
        var binary = window.atob(data);
        var bytes = new Uint8Array(binary.length);
        var i;
        for (i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        resolve(new Blob([bytes], { type: 'image/jpeg' }));
      } catch (error) { reject(error); }
    });
  }

  function compressProfileImage(file, folder) {
    if (!file) return Promise.resolve(file);
    if (!file.type || file.type.indexOf('image/') !== 0) {
      return Promise.reject(new Error('Please select a valid image file for your profile.'));
    }

    var maxSize = limits[folder];
    var targetSize = targets[folder];
    if (allowedTypes[String(file.type).toLowerCase()] && file.size <= targetSize) return Promise.resolve(file);

    return loadImage(file).then(function (image) {
      var maxSide = folder === 'covers' ? 2560 : 1800;
      var scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      var width = Math.max(1, Math.round(image.naturalWidth * scale));
      var height = Math.max(1, Math.round(image.naturalHeight * scale));
      var canvas = document.createElement('canvas');
      var context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not prepare this photo. Please try a JPG or PNG image.');

      var baseName = String(file.name || 'frnxup-profile-photo').replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]/gi, '_').slice(0, 48) || 'frnxup-profile-photo';
      var qualities = [0.9, 0.84, 0.78, 0.72, 0.66, 0.6];
      var attempt = 0;
      var lastBlob = null;

      function nextAttempt() {
        if (attempt >= qualities.length) {
          if (lastBlob && lastBlob.size <= maxSize) return Promise.resolve(makeFile(lastBlob, baseName + '-frnxup.jpg'));
          return Promise.reject(new Error('This photo is still too large after compression. Please choose a smaller image.'));
        }
        canvas.width = width;
        canvas.height = height;
        context = canvas.getContext('2d');
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, width, height);
        context.imageSmoothingEnabled = true;
        try { context.imageSmoothingQuality = 'high'; } catch (_) {}
        context.drawImage(image, 0, 0, width, height);
        var quality = qualities[attempt];
        attempt += 1;
        return canvasBlob(canvas, quality).then(function (blob) {
          lastBlob = blob;
          if (blob.size <= targetSize) return makeFile(blob, baseName + '-frnxup.jpg');
          if (attempt === 2 || attempt === 4) {
            width = Math.max(640, Math.round(width * 0.82));
            height = Math.max(640, Math.round(height * 0.82));
          }
          return nextAttempt();
        });
      }
      return nextAttempt();
    });
  }

  FX.upload = function (file, folder) {
    var self = this;
    if (file && (folder === 'avatars' || folder === 'covers')) {
      return compressProfileImage(file, folder).then(function (prepared) {
        return originalUpload.call(self, prepared, folder);
      });
    }
    return originalUpload.call(self, file, folder);
  };
  FX.__profileImageUploadCompat = true;
})(window, document);
