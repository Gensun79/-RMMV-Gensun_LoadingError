/*:
 * @plugindesc [MV] v1.0 Prevents the game from stopping when it encounters a loading error.
 * @author Gensun
 *
 * @param imageName
 * @text Default image
 * @desc The image to use when an image fails to load
 * @dir img/system
 * @type file
 *
 * @help
 * ==============================================================================
 * This plugin only works for image, audio, and movie files. Additionally, error
 * messages are moved to the top-left of the screen and expire after 30 seconds.
 *
 * Shared under a MIT license
 */
 
(function() {
	
let param = PluginManager.parameters('Gensun_LoadingError')
let defaultBitmap = ImageManager.reserveSystem(param.imageName);

Bitmap.prototype._onError = function() {
	this._image = defaultBitmap._image;
    this._url = defaultBitmap._url;
    this._onLoad();
};

//Override
ResourceHandler.createLoader = function(url, retryMethod, resignMethod, retryInterval) {
    retryInterval = retryInterval || this._defaultRetryInterval;
    var reloaders = this._reloaders;
    var retryCount = 0;
    return function() {
        if (retryCount < retryInterval.length) {
            setTimeout(retryMethod, retryInterval[retryCount]);
            retryCount++;
        } else {
            if (resignMethod) {
                resignMethod();
            }
            if (url) {
				console.error('Loading Error:', url)
				Graphics.printLoadingError(url);
                reloaders.push(function() {
                    retryCount = 0;
                    retryMethod();
                });
            }
        }
    };
};

let _onVideoError = Graphics._onVideoError;
Graphics._onVideoError = function() {
	Graphics.printLoadingError(Graphics._video.src);
    _onVideoError.call(this);
};

let _updateErrorPrinter = Graphics._updateErrorPrinter
Graphics._updateErrorPrinter = function() {
    _updateErrorPrinter.call(this);
    this._errorPrinter.style.textAlign = 'left';
    this._errorPrinter.style.marginTop = '10px';
};

Graphics._makeErrorHtml = function(name, message) {
    return ('<font color="yellow"><b>' + name + '</b></font>' +
            '<font color="white">' + message + '</font><br>');
};

Graphics.printLoadingError = function(url) {
    if (this._errorPrinter) {
		let i = (Graphics.errorCount || 0);
		Graphics.errorCount = ++i;
		setTimeout(function() {
			if (i == Graphics.errorCount) {
				Graphics._errorPrinter.innerHTML = '';
				Graphics.errorCount = 0;
			}
		}, 30 * 1000);
        this._errorPrinter.innerHTML += this._makeErrorHtml('Missing file: ', url);
    }
};

//Error bitmaps should disable the setFrame function so the image appears in whole
let _onBitmapLoad = Sprite.prototype._onBitmapLoad;
Sprite.prototype._onBitmapLoad = function(bitmapLoaded) {
    if (this._bitmap._image === defaultBitmap._image) {
		this.setFrame = function(){}
	}
	_onBitmapLoad.call(this, bitmapLoaded);
};

})();
