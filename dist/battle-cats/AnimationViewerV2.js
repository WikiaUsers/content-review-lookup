// Investigate if the animation viewer can be implemented here
function testFandomImageCORS() {
    const imageURL = "/Special:Redirect/file/076_u.png";

    const img = new Image();

    img.crossOrigin = "anonymous";

    img.onload = function () {
        console.group("Fandom image CORS test");

        console.log("Image loaded:", true);
        console.log("Final URL:", img.currentSrc);
        console.log(
            "Image dimensions:",
            img.naturalWidth,
            "x",
            img.naturalHeight
        );

        // Test 1: Canvas 2D pixel access
        const canvas2D = document.createElement("canvas");
        canvas2D.width = 1;
        canvas2D.height = 1;

        const ctx2D = canvas2D.getContext("2d");

        try {
            ctx2D.drawImage(img, 0, 0, 1, 1);
            ctx2D.getImageData(0, 0, 1, 1);

            console.log("Canvas 2D pixel access: PASS");
        } catch (error) {
            console.error("Canvas 2D pixel access: FAIL", error);
        }

        // Test 2: WebGL texture upload
        const glCanvas = document.createElement("canvas");
        const gl =
            glCanvas.getContext("webgl") ||
            glCanvas.getContext("experimental-webgl");

        if (!gl) {
            console.error("WebGL is unavailable.");
            console.groupEnd();
            return;
        }

        const texture = gl.createTexture();

        gl.bindTexture(gl.TEXTURE_2D, texture);

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MIN_FILTER,
            gl.LINEAR
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MAG_FILTER,
            gl.LINEAR
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_WRAP_S,
            gl.CLAMP_TO_EDGE
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_WRAP_T,
            gl.CLAMP_TO_EDGE
        );

        try {
            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                img
            );

            const error = gl.getError();

            if (error === gl.NO_ERROR) {
                console.log("WebGL texture upload: PASS");
            } else {
                console.error(
                    "WebGL texture upload: FAIL",
                    "Error code:",
                    error
                );
            }
        } catch (error) {
            console.error("WebGL texture upload: FAIL", error);
        }

        gl.deleteTexture(texture);

        console.groupEnd();
    };

    img.onerror = function () {
        console.error(
            "Image loading failed. Check the Network tab for HTTP or CORS errors.",
            imageURL
        );
    };

    img.src = imageURL;
}

mw.hook('wikipage.content').add(($content) => {
	$content[0].querySelectorAll('.animation_viewer_v2').forEach(template => {
		testFandomImageCORS();
	});
});