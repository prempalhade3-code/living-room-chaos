def mood(n,ev=None):
    if n=='day':
        SL.set_intensity(6.5); SL.set_editor_property('temperature',6000.); SL.set_editor_property('light_source_angle',.7); SK.set_intensity(2.6); post(auto_exposure_bias=2.55); [lamps(g,0) for g in LAMPS]
    else:
        SL.set_intensity(.55); SL.set_editor_property('temperature',9500.); SL.set_editor_property('light_source_angle',60.); SK.set_intensity(3.2); post(auto_exposure_bias=ev); [lamps(g,1) for g in LAMPS]
ptset(48)
then(lambda: mood('lamps',-.6)); capshot('dusk1',((3.6,1.6,8.8),38,-6,80),640,400,52,True)
then(lambda: mood('lamps',-1.8)); capshot('dusk2',((3.6,1.6,8.8),38,-6,80),640,400,52,True)
then(lambda: mood('day'))
