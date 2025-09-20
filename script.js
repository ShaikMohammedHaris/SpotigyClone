let currFolder;
let song;
let audio = new Audio();
async function getSongs(folder){
    currFolder= folder;
    let a = await fetch(`http://127.0.0.1:5500/${currFolder}/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML=response;
    let as = div.getElementsByTagName("a");
    song =[];
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if(element.href.endsWith(".mp3")){
            song.push(element.href.split(`/${currFolder}/`)[1]);
        }
    } 
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
    for(let songs of song){
        songUL.innerHTML="";
        songUL.innerHTML = songUL.innerHTML+`<li> 
                <img src="music.svg" alt="This is music">
                <div class="info">
                  <div>${songs}</div>
                  <div>hero</div>
               </div>
               <div class="playnow">
                 <span>Plan Now</span>
                  <img src="smallplay.svg" alt="" class="invert">
               </div>
     </li>`;
    }
    //add an event listener to each song
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click",()=>{
            playMusic(e.querySelector(".info>div").innerHTML);
        })  
    });
}
function convertToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds == null) return "00:00";
    let totalSeconds = parseFloat(seconds);
    let mm = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    let ss = String(Math.floor(totalSeconds % 60)).padStart(2, '0');
    return `${mm}:${ss}`;
}
const playMusic=(track,pause=false)=>{
        audio.src = `/${currFolder}/`+track;
        if(pause==false){
            audio.play();
            play.src= "pause.svg";
        }
        document.querySelector(".songinfo").innerHTML=track
        document.querySelector(".songtime").innerHTML="00:00 / 00:00 "
    }

async function displayAlbums() {
    let a = await fetch(`http://127.0.0.1:5500/songs/`);
    let response = await a.text();
    let cards = document.querySelector(".cardContainer");
    let div = document.createElement("div");
    div.innerHTML=response;
    let anchors =div.getElementsByTagName("a");
    Array.from(anchors).forEach(async(e)=>{
        if(e.href.includes("/songs/")){
           let folder =e.href.split("/").slice(-1)[0];
            let a = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
            let response = await a.json();
            cards.innerHTML =cards.innerHTML+`<div data-folder="${folder}" class="card round">
              <div class="play">
                <svg width="50" height="50" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="cursor:pointer;">
                <circle cx="50" cy="50" r="48" fill="#1DB954" stroke="#000" stroke-width="2"/>
                 <polygon points="40,30 70,50 40,70" fill="#000000"/>
                </svg>
              </div>
            <img src="/songs/${folder}/cover.jpg" alt="This is a image"/>
            <h4>${response.title}</h4>
            <p>${response.description}</p>
            </div> `
        }
        //load the album when we click the card
        Array.from(document.getElementsByClassName("card")).forEach(e=>{
            e.addEventListener("click", async items=>{
                song = await getSongs(`songs/${items.currentTarget.dataset.folder}`)    ;
            })
        })
    })
}
async function main(){
    await getSongs("songs/ncs");
    playMusic(song[0],true);
    //display all the albums on the page
    await displayAlbums();
    //show all songs in the playList.
    play.addEventListener("click",()=>{
        if(audio.paused){
            audio.play();
            play.src= "pause.svg";
        }
        else{
            audio.pause();
            play.src = "playButton.svg";
        }
    })
    audio.addEventListener("timeupdate",()=>{
        document.querySelector(".songtime").innerHTML = `${convertToMinutesSeconds(audio.currentTime)}/${convertToMinutesSeconds(audio.duration)}`;
        document.querySelector(".circle").style.left=audio.currentTime/audio.duration*100+"%";
    })
    document.querySelector(".seekbar").addEventListener("click",e=>{
       let percent = (e.offsetX/e.target.getBoundingClientRect().width)*100;
        document.querySelector(".circle").style.left= percent+ "%";
        audio.currentTime = ((audio.duration)*percent)/100;
    })
    document.querySelector(".hamburger").addEventListener("click",()=>{
        document.querySelector(".left").style.left = 0;
    })
    document.querySelector(".closeIcon").addEventListener("click",()=>{
        document.querySelector(".left").style.left = "-100%";
    })
    prev.addEventListener("click",()=>{
        console.log("prev is clicked");
        console.log(audio.src.split("/").slice(-1)[0]);
        let index = song.indexOf(audio.src.split("/").slice(-1)[0]);
        if((index-1)>=0){
            playMusic(song[index-1]);    
        }
    })
    //for next
    next.addEventListener("click",()=>{
        let index = song.indexOf(audio.src.split("/").slice(-1)[0]);
        if((index+1)<song.length){
            playMusic(song[index+1])
        } 
    })
    //for volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change",(e)=>{
        console.log(e.target.value/100);
        audio.volume = e.target.value/100;
    })
    //add an event listener to mute
    document.querySelector(".volume>img").addEventListener("click",e=>{
        if(e.target.src.includes("volume.svg")){
            e.target.src = "mute.svg";
            audio.volume=0;
            document.querySelector(".range").getElementsByTagName("input")[0].value=0;

        }
        else{
            e.target.src = "volume.svg" 
            document.querySelector(".range").getElementsByTagName("input")[0].value=10;
            audio.volume = .10;
        }        
    })  
}
main();