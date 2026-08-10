const webglcanvas = document.getElementById("webgl_canvas");
const gl = webglcanvas.getContext("webgl2");

gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

const ParticleShader = gl.createProgram();

webglcanvas.width = webglcanvas.clientWidth;
webglcanvas.height = webglcanvas.clientHeight;
const xPX = 2/webglcanvas.width;
const yPX = 2/webglcanvas.height;
let fillStyle = [0.7,0.7,0.7,1];

function setupParticleShader(){
    // compiling source code for the vertex shader in this js file

    // taking input of x,y,radius
    const vertexShaderSourceCode = `#version 300 es
    precision mediump float;

    in float px;
    in float py;
    in float pradius;
    in float pKE_input;

    out float KE;
  
    uniform float canvasWidth;
    uniform float canvasHeight;
    uniform bool ShowDensityMap;

    uniform float SmoothingRadius;

    void main(){

        float x = ((px-290.0)/canvasWidth) * 2.0 - 1.0;
        float y = 1.0 - (py/canvasHeight) * 2.0;
        gl_Position = vec4(x, y, 0.0, 1.0);

        if(ShowDensityMap){gl_PointSize = SmoothingRadius;}
        else{gl_PointSize = 2.0*pradius;}

        KE = pKE_input;

    }`;


    // create and compile vertex shader from source code
    const vertexShader = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vertexShader,vertexShaderSourceCode);
    gl.compileShader(vertexShader);

    // check if compiled successfully
    if(!gl.getShaderParameter(vertexShader,gl.COMPILE_STATUS)){
        console.log(gl.getShaderInfoLog(vertexShader));
        return;
    }

    // compiling source code for fragment shader in this js file
    const fragmentShaderSourceCode = `#version 300 es
    precision mediump float;

    uniform vec4 i_color;
    in float KE;

    out vec4 outputColor;

    uniform bool useParticleColor;
    uniform bool ShowDensityMap;

    uniform float Brightness;
    uniform float SmoothingRadius;

    void main(){
        vec2 position = gl_PointCoord - vec2(0.5);
        float distance = length(position);
        if(distance>0.5){discard;}

        if(useParticleColor){
            float r = KE / 255.0;
            float g =  0.7 - KE*KE/510000.0;
            float b = 1.0 - KE/85.0;
            float a = 1.0;

            if(ShowDensityMap){
                a = (1.0-distance)*Brightness/(SmoothingRadius);
            }

            outputColor = vec4(r,g,b,a);
        }
        else{outputColor = vec4(i_color);}
    }` ;


    // create and compile fragment shader from source code
    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fragmentShader,fragmentShaderSourceCode);
    gl.compileShader(fragmentShader);

    // check if compiled successfully
    if(!gl.getShaderParameter(fragmentShader,gl.COMPILE_STATUS)){
        console.log(gl.getShaderInfoLog(fragmentShader));
        return;
    }

    gl.attachShader(ParticleShader,vertexShader);
    gl.attachShader(ParticleShader,fragmentShader);
    // now link the program to make sure shaders are compatible with each other
    gl.linkProgram(ParticleShader);
    if(!gl.getProgramParameter(ParticleShader,gl.LINK_STATUS)){
        console.log(gl.getProgramLogInfo(ParticleShader));
        return;
    }
}

setupParticleShader();
gl.useProgram(ParticleShader);
gl.viewport(0,0,webglcanvas.width,webglcanvas.height);
const canvasWLocation = gl.getUniformLocation(ParticleShader,"canvasWidth");
gl.uniform1f(canvasWLocation, webglcanvas.width);
const canvasHLocation = gl.getUniformLocation(ParticleShader,"canvasHeight");
gl.uniform1f(canvasHLocation, webglcanvas.height);

const pxBuffer = gl.createBuffer();
const pyBuffer = gl.createBuffer();
const prBuffer = gl.createBuffer();
const pKEBuffer = gl.createBuffer();

const xLocation = gl.getAttribLocation(ParticleShader, "px");
const yLocation = gl.getAttribLocation(ParticleShader, "py");
const rLocation = gl.getAttribLocation(ParticleShader, "pradius");
const KELocation = gl.getAttribLocation(ParticleShader, "pKE_input")

const colorLocation = gl.getUniformLocation(ParticleShader,"i_color");
gl.uniform4f(colorLocation,fillStyle[0],fillStyle[1],fillStyle[2],fillStyle[3]);

function pdraw(){

    densityMap ? gl.enable(gl.BLEND) : gl.disable(gl.BLEND);
    const useParticleColorLocation = gl.getUniformLocation(ParticleShader,"useParticleColor");
    gl.uniform1f(useParticleColorLocation,showparticlecolour);

    gl.bindBuffer(gl.ARRAY_BUFFER,pxBuffer);
    gl.enableVertexAttribArray(xLocation);
    gl.vertexAttribPointer(xLocation,1,gl.FLOAT,false,0,0);
    gl.bufferData(gl.ARRAY_BUFFER,px,gl.DYNAMIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER,pyBuffer);
    gl.enableVertexAttribArray(yLocation);
    gl.vertexAttribPointer(yLocation,1,gl.FLOAT,false,0,0);
    gl.bufferData(gl.ARRAY_BUFFER,py,gl.DYNAMIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER,prBuffer);
    gl.enableVertexAttribArray(rLocation);
    gl.vertexAttribPointer(rLocation,1,gl.FLOAT,false,0,0);
    gl.bufferData(gl.ARRAY_BUFFER,pradius,gl.DYNAMIC_DRAW);

    const ShowDensityMapLocation = gl.getUniformLocation(ParticleShader,"ShowDensityMap");
    gl.uniform1i(ShowDensityMapLocation,densityMap);

    const SmoothingRadiusLocation = gl.getUniformLocation(ParticleShader,"SmoothingRadius");
    gl.uniform1f(SmoothingRadiusLocation,densityMapSmoothingRadius);

    const BrightnessLocation = gl.getUniformLocation(ParticleShader,"Brightness");
    gl.uniform1f(BrightnessLocation,densityMapBrightness);

    // const ParticlenumLocation = gl.getUniformLocation(ParticleShader,"Particlenum");
    // gl.uniform1f(ParticlenumLocation,n);
    
    gl.bindBuffer(gl.ARRAY_BUFFER,pKEBuffer);
    gl.enableVertexAttribArray(KELocation);
    gl.vertexAttribPointer(KELocation,1,gl.FLOAT,false,0,0);
    gl.bufferData(gl.ARRAY_BUFFER,pKE,gl.DYNAMIC_DRAW);
    
    gl.drawArrays(gl.POINTS, 0, n);

}
