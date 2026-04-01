function OpenKeyframeModal() {
    var root = findRoot($.GetContextPanel());
    var modal = root.FindChildTraverse("KeyframeModal");
    modal.RemoveClass("KeyframeModalVis")
    var input = root.FindChildTraverse("SpecPosInput");
    var tick = root.FindChildTraverse("TickInput")
    input.text = "";
    tick.text = "";
    input.SetFocus();
}

function findRoot(p) {
    while (p.GetParent?.()) p = p.GetParent();
    return p;
}
