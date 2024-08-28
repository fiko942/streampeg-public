function formatSecondsToIndonesianDuration(seconds) {
    if(seconds < 0) { return 'INVALID_TIME' }
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secondsRemaining = seconds   
   % 60;
  
    let durationString = "";
  
    if (hours > 0) {
      durationString += `${hours} Jam`;
    }
  
    if (minutes > 0) {
      if (durationString.length > 0) {
        durationString += " ";
      }
      durationString += `${minutes} Menit`;
    }
  
    if (secondsRemaining > 0) {
      if (durationString.length > 0) {
        durationString += " ";
      }
      durationString += `${secondsRemaining} Detik`;
    }
  
    return durationString;
  }
  

  export default formatSecondsToIndonesianDuration