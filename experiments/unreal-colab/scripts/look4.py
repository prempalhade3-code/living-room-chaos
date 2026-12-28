def mood(n):
    if n=='day':
        SL.set_intensity(6.5); SL.set_editor_property('temperature',6000.); SL.set_editor_property('light_source_angle',.7); SK.set_intensity(2.6); post(auto_exposure_bias=2.55,white_temp=6500.); [lamps(g,0) for g in LAMPS]
    else:
        SL.set_intensity(2.2); SL.set_editor_property('temperature',12000.); SL.set_editor_property('light_source_angle',60.); SK.set_intensity(3.); post(auto_exposure_bias=-2.9,white_temp=4600.); [lamps(g,1) for g in LAMPS]
ptset(48)
capshot('back',((.6,1.6,4.2),180,2,95),640,400,52,True)
capshot('side',((-3.3,1.6,8.4),-110,2,95),640,400,52,True)
capshot('up',((.3,1.6,7.0),0,0,90),400,400,52,True,UP)
then(lambda: mood('lamps')); capshot('dusk3',((3.6,1.6,8.8),38,-6,80),640,400,52,True)
capshot('dusk4',PHOTO,400,517,52,True)
then(lambda: mood('day'))
