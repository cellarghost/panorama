var keyframes = [];
let SequenceCtrl = null;

function OnSubmit() {
    var root = findRoot($.GetContextPanel());
    var input = $.GetContextPanel().FindChildTraverse("SpecPosInput");
    var tickEl = root.FindChildTraverse("TickInput");
    var tick = tickEl.text;
    var raw = input.text;
    var camera = ParseSpecPos(raw);
    var keyframe = {camera: camera, tick: tick};

    if (keyframe) {
        keyframes.push(keyframe);
        $.Msg(`Keyframe added!`);
        $.Msg(`Keyframe added: ${keyframe.tick}, ${keyframe.camera.x}`);
        CloseModal();
    } else {
        // highlight the input red to signal bad parse
        $.Msg("Error: Keyframe doesn't exist -- ");
        $.Msg(`Input text: ${raw}`);
        $.Msg(`Keyframe: ${JSON.stringify(keyframe)}`);
    }
}

function OnCancel() {
    CloseModal();
}

function CloseModal() {
    var root = findRoot($.GetContextPanel());
    var modal = root.FindChildTraverse("KeyframeModal");
    modal.AddClass("KeyframeModalVis");
}

function findRoot(p) {
    while (p.GetParent?.()) p = p.GetParent();
    return p;
}

function ParseSpecPos(raw) {
    // matches: setpos -123.45 678.9 100.0; setang -10.0 90.0 0.0
    var match = raw.match(/spec_goto\s+([\-\d.]+)\s+([\-\d.]+)\s+([\-\d.]+)\s+([\-\d.]+)\s+([\-\d.]+)/);

    if (match) {
        var posX  = parseFloat(match[1]); // -7409.1
        var posY  = parseFloat(match[2]); // 2970.8
        var posZ  = parseFloat(match[3]); // 344.3
        var pitch = parseFloat(match[4]); // 0.0
        var yaw   = parseFloat(match[5]); // 61.9
    } else {
        $.Msg("Input Error");
    }

    return {
        x:     posX,
        y:     posY,
        z:     posZ,
        pitch: pitch,
        yaw:   yaw,
    };
}

function RenderKeyframePanel()  {
    try {
        let parentPanel = findRoot($.GetContextPanel()).FindChildTraverse("spect_campath");
        parentPanel.RemoveAndDeleteChildren();
        for (const keyf of keyframes) {
            let newChildPanel = $.CreatePanel( "Panel", parentPanel, `keyframe-${keyf.tick}` );
            newChildPanel.BLoadLayout( "s2r://panorama/layout/keyframes.vjs_c", false, false );
            let label = newChildPanel.FindChildTraverse("keyframe_label");
            const updateLabel = () => {
                try {
                    if (label) {
                        label.text = `${keyf.tick} : ${JSON.stringify(keyf.camera)}`;
                    } else {
                        $.Schedule(0.05, () => {label.text = `${keyf.tick} : ${JSON.stringify(keyf.camera)}`;})
                    }
                    $.Msg(`${label.text}`)
                } catch(err) {
                    $.Msg(`ERROR: ${err}`)
                    $.Msg(`Err Label: ${JSON.stringify(Object.keys(label))}`)
                }
            }
            executeAfterDelay(updateLabel, 0.15);
        }
    } catch(err) {
        $.Msg(`${err}`);
    }
}

function Delay(fDelay) {
    return new Promise(resolve => $.Schedule(fDelay, () => resolve()));
}

async function DisplayKeyframesAsync() {
    while (true) {
        await Delay(0.2);
        $.Msg(`Polling keyframes`);
        if (keyframes) {
            RenderKeyframePanel();
        } else {
            $.Msg("No keyframe array initialized.")
        }
    }
}

async function executeAfterDelay(fn, fDelay) {
    await Delay(fDelay);
    fn();
}

DisplayKeyframesAsync();