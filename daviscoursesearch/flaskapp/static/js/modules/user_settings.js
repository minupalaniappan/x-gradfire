import {MajorSelect} from 'onboard'

export var user_settings = {
    _init: function() {
      DCS['signup']._init();
      var remove_major_btns = document.getElementsByClassName('remove_major');
      for(var i = 0; i < remove_major_btns.length; i++) {
        var btn = remove_major_btns[i];
        btn.addEventListener('click', DCS['signup'].removeMajor);
      }
    }
}