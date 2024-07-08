import { useState,useEffect, useCallback } from "react";

export default function Menu(props){
    const [rangeValue, setRangeValue] = useState(2);
    const [rangeLheight, setRangeLheight] = useState(1);
    const [playing, setPlaying] = useState(false);
    const [scrollInterval, setScrollInterval] = useState(null);
    const [scrollSpeed, setScrollSpeed] = useState(1);
   

    useEffect(() => {
        if (props.size !== undefined) {
        setRangeValue(props.size);
        }
    }, [props.size]);

    useEffect(() => {
        if (props.lineh !== undefined) {
            setRangeLheight(props.lineh);
        }
    }, [props.lineh]);

    const handleChange = (event) => {
        const newValue = event.target.value;
        setRangeValue(newValue);
        if(props.size !== newValue){
            props.changeSize(newValue);
        }
    };

    const handleLineheight = (event) => {
        const newValue = event.target.value;
        setRangeLheight(newValue);
        if(props.lineh !== newValue){
            props.changeLheight(newValue);
        }
    };

    function dohorizontalFlip(){
        if(document.getElementsByClassName('text-content')[0].classList.contains('horizontal-flip')){
            document.getElementsByClassName('text-content')[0].classList.remove('horizontal-flip')
        }else{
            document.getElementsByClassName('text-content')[0].classList.add('horizontal-flip')
        }
    }

    function doVerticalFlip(){
        if(document.getElementsByClassName('text-content')[0].classList.contains('vertical-flip')){
            document.getElementsByClassName('text-content')[0].classList.remove('vertical-flip')
        }else{
            document.getElementsByClassName('text-content')[0].classList.add('vertical-flip')
        }
    }

    const requestFullscreen = (element) => {
        return new Promise((resolve, reject) => {
          if (element.requestFullscreen) {
            element.requestFullscreen().then(resolve).catch(reject);
          } else if (element.mozRequestFullScreen) { // Firefox
            element.mozRequestFullScreen().then(resolve).catch(reject);
          } else if (element.webkitRequestFullscreen) { // Chrome, Safari, Opera
            element.webkitRequestFullscreen().then(resolve).catch(reject);
          } else if (element.msRequestFullscreen) { // IE/Edge
            element.msRequestFullscreen().then(resolve).catch(reject);
          } else {
            reject(new Error("Fullscreen API is not supported"));
          }
        });
      };
      
      const exitFullscreen = () => {
        return new Promise((resolve, reject) => {
          if (document.exitFullscreen) {
            document.exitFullscreen().then(resolve).catch(reject);
          } else if (document.mozCancelFullScreen) { // Firefox
            document.mozCancelFullScreen().then(resolve).catch(reject);
          } else if (document.webkitExitFullscreen) { // Chrome, Safari, Opera
            document.webkitExitFullscreen().then(resolve).catch(reject);
          } else if (document.msExitFullscreen) { // IE/Edge
            document.msExitFullscreen().then(resolve).catch(reject);
          } else {
            reject(new Error("Fullscreen API is not supported"));
          }
        });
      };

    const handleToggleFullscreen = useCallback(() => {

        if (!document.fullscreenElement) {
          requestFullscreen(document.documentElement).then(() => {
            document.getElementById('toggleFullScreen').classList.remove('bi-arrows-fullscreen');
            document.getElementById('toggleFullScreen').classList.add('bi-fullscreen-exit');
            
          }).catch((err) => {
            console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
          });
        } else {
          exitFullscreen().then(() => {
            
            document.getElementById('toggleFullScreen').classList.remove('bi-fullscreen-exit');
            document.getElementById('toggleFullScreen').classList.add('bi-arrows-fullscreen');
          }).catch((err) => {
            console.error(`Error attempting to exit full-screen mode: ${err.message} (${err.name})`);
          });
        }
      },[]);


    const toggleScrolling = () => {
        if (playing) {
            setPlaying(false);
            clearInterval(scrollInterval);
            [...document.getElementsByClassName('playpausebutton')].forEach(item => {
                item.classList.remove('bi-pause-circle-fill');
            });
            [...document.getElementsByClassName('playpausebutton')].forEach(item => {
                item.classList.add('bi-play-circle-fill');
            });
            document.getElementsByTagName('body')[0].classList.remove('overlay');
            document.getElementsByClassName('another')[0].classList.add('d-none');
            document.getElementsByClassName('menu-wrapper')[0].classList.remove('opacity');
        } else {
            [...document.getElementsByClassName('playpausebutton')].forEach(item => {
                item.classList.remove('bi-play-circle-fill');
            });
            [...document.getElementsByClassName('playpausebutton')].forEach(item => {
                item.classList.add('bi-pause-circle-fill');
            });
            document.getElementsByTagName('body')[0].classList.add('overlay');
            document.getElementsByClassName('another')[0].classList.remove('d-none');
            document.getElementsByClassName('menu-wrapper')[0].classList.add('opacity');
            setPlaying(true);
            const interval = setInterval(() => {
                window.scrollBy(0, scrollSpeed);
                if (window.innerHeight + window.scrollY >= document.body.offsetHeight) {
                    clearInterval(interval);
                    setPlaying(false);
                    [...document.getElementsByClassName('playpausebutton')].forEach(item => {
                        item.classList.remove('bi-pause-circle-fill');
                    });
                    [...document.getElementsByClassName('playpausebutton')].forEach(item => {
                        item.classList.add('bi-play-circle-fill');
                    });
                    document.getElementsByClassName('another')[0].classList.add('d-none');
                    document.getElementsByClassName('menu-wrapper')[0].classList.remove('opacity');
                }
            }, 1);
            setScrollInterval(interval);
        }
    };

    const handleSpeedChange = (event) => {
        setScrollSpeed(Number(event.target.value));

        if(playing){
            clearInterval(scrollInterval);
            const interval = setInterval(() => {
                window.scrollBy(0, scrollSpeed);
                if (window.innerHeight + window.scrollY >= document.body.offsetHeight) {
                    clearInterval(interval);
                    setPlaying(false);
                }
            }, 1);
            setScrollInterval(interval);
            
        }               
    };

    const resetAll = ()=>{
        window.scrollTo({
            top: 0,
            behavior: 'smooth' // for smooth scrolling
          });
        
        document.getElementsByClassName('text-content')[0].classList.remove('horizontal-flip');
        document.getElementsByClassName('text-content')[0].classList.remove('vertical-flip');
    }


    useEffect(() => {
        return () => clearInterval(scrollInterval); // Clear interval on component unmount
    }, [scrollInterval]);

    useEffect(()=>{
        const handleKeyPress = (event) => {

            if (event.code === 'Enter') {
            // Handle Enter key press
            console.log('Enter key pressed');
            }else if (event.code === 'Space') {
                event.preventDefault();
                document.getElementsByClassName('playpausebutton')[0].click(); 
            } else if(event.code === 'ArrowRight') {
                let val = parseFloat(document.getElementById('fontsize').value);
                if(val < 20){
                    event.preventDefault();
                    val = val + 0.5;
                    props.changeSize(val); 
                }
        
            }else if(event.code === 'ArrowLeft') {
                let val = parseFloat(document.getElementById('fontsize').value);
                if(val > 0){
                    event.preventDefault();
                    val = val - 0.5;
                    props.changeSize(val);
                }         
            }else if(event.code === 'ArrowDown') {
                let val = parseFloat(document.getElementById('lheight').value);
                event.preventDefault();
                if(val > 1){    
                    val = val - 0.1;
                    val = val.toFixed(1);
                    props.changeLheight(val);
                }         
            }else if(event.code === 'ArrowUp') {
                event.preventDefault();
                let lval = parseFloat(document.getElementById('lheight').value); 
                if(lval < 20){
                    lval =lval + 0.1;
                    lval = lval.toFixed(1);
                    props.changeLheight(lval);
                }         
            }else if(event.code === 'Comma') {
                event.preventDefault();
                let lval = parseFloat(document.getElementById('scrollspeed').value); 
                if(lval > 0){
                    lval =lval - 0.2;
                    lval = lval.toFixed(1);
                    setScrollSpeed(lval);
                    if(playing){
                        console.log(scrollSpeed);
                        clearInterval(scrollInterval);
                        const interval = setInterval(() => {
                            window.scrollBy(0, scrollSpeed);
                            if (window.innerHeight + window.scrollY >= document.body.offsetHeight) {
                                clearInterval(interval);
                                setPlaying(false);
                            }
                        }, 1);
                        setScrollInterval(interval);      
                    } 
                }         
            }else if(event.code === 'Period') {
                event.preventDefault();
                let lval = parseFloat(document.getElementById('scrollspeed').value); 
                if(lval < 20){
                    lval =lval + 0.2;
                    lval = lval.toFixed(1);
                    setScrollSpeed(lval);
                    if(playing){
                        clearInterval(scrollInterval);
                        const interval = setInterval(() => {
                            window.scrollBy(0, scrollSpeed);
                            if (window.innerHeight + window.scrollY >= document.body.offsetHeight) {
                                clearInterval(interval);
                                setPlaying(false);
                            }
                        }, 1);
                        setScrollInterval(interval);      
                    } 
                }         
            }else if(event.code === 'KeyF') {
                event.preventDefault();
              
                handleToggleFullscreen();
            }else if(event.code === 'KeyR'){
                event.preventDefault();
                resetAll();
            }else if(event.code === 'Semicolon'){
                event.preventDefault();
                dohorizontalFlip();
            }else if(event.code === 'Quote'){
                event.preventDefault();
                doVerticalFlip();
            }else{
                console.log(event.code)
            }
        };
        document.body.addEventListener('keydown', handleKeyPress);
    
        // Clean up the event listener on component unmount
        return () => {
            document.body.removeEventListener('keydown', handleKeyPress);
        };
    },[handleToggleFullscreen,playing,props,scrollInterval,scrollSpeed]);
    

    return(
        <>
        <div className="menu-wrapper">
            <div className="input-wrapper d-flex gap-4">
                <div className="form-group d-flex flex-column gap-2">
                    <label>Font Size : {rangeValue }rem</label>
                    <input
                        type="range"
                        min="1"
                        max="20"
                        step="0.1"
                        value={rangeValue}
                        onChange={handleChange}
                        title={rangeValue}
                        id="fontsize"
                    />
                </div>
                <div className="form-group d-flex flex-column gap-2">
                    <label>Line Height : {rangeLheight }</label>
                    <input
                        type="range"
                        min="1"
                        max="20"
                        step="0.1"
                        value={rangeLheight}
                        onChange={handleLineheight}
                        title={rangeLheight}
                        id="lheight"
                    />
                </div>
                <div className="form-group d-flex flex-column gap-2">
                    <label>Scroll Speed : {scrollSpeed }</label>
                    <input
                        type="range"
                        min="0"
                        max="20"
                        step="0.2"
                        value={scrollSpeed}
                        onChange={handleSpeedChange}
                        title={scrollSpeed}
                        id="scrollspeed"
                    />
                </div>
                <i className="bi bi-symmetry-horizontal" onClick={ dohorizontalFlip } title="Horizontal Flip" ></i>
                <i className="bi bi-symmetry-vertical" onClick={ doVerticalFlip } title="Vertical Flip"></i>
            </div>
            <div className="play-wrapper">
                    <i className="bi bi-bootstrap-reboot" onClick={resetAll}></i>
                    <i className="bi bi-play-circle-fill playpausebutton" onClick={ toggleScrolling }></i>
                    <i id="toggleFullScreen" className="bi bi-arrows-fullscreen" onClick={ handleToggleFullscreen } ></i>
            </div>
        </div>
        <i className="bi bi-play-circle-fill d-none playpausebutton another" onClick={ toggleScrolling }></i>
        </>
    );
}