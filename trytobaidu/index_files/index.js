/**
 *  Designed by WolfBolin
 *  https://wolfbolin.com
 *  mailto@wolfbolin.com
 */
// 剪切板功能模块
var clipboard = new ClipboardJS('.copy');
clipboard.on('success', function(e) {
    console.log(e);
    $("#tip1").text("已将链接复制到剪切板");
    $("#tip2").text("快把这智慧的链接糊给他吧");
});
clipboard.on('error', function(e) {
    console.log(e);
    $("#tip1").text("不知道为啥复制失败了");
    $("#tip2").text("你可以手动复制框内的文本");
});
var hostname = window.location.origin + window.location.pathname;
var typingTimer;
var navigationTimer;
// 延迟递归完成文本数输入
function addSearchText(text, time) {
    text = String(text);
    time = Number(time);
    input = $("#search-input").val() + text.substr(0, 1);
    $("#search-input").val(input);
    text = text.slice(1); // 删除已经写入的第一个字符
    if (text.length == 0) {
        return; // 递归结束
    }
    // 递归循环写入
    typingTimer = setTimeout(addSearchText, time, text, time);
}
// 重置页面状态为无输入无动画状态
function gotoBeginStatus() {
    mouse_obj = $("#fake-mouse");
    clearTimeout(typingTimer);
    clearTimeout(navigationTimer);
    mouse_obj.stop(true);
    mouse_obj.css("display", "none");
    $("#tip1").text("我帮您教他如何使用百度搜索");
    $("#tip2").text("将问题输入后点击\"百度一下\"");
    $("#link").css("display", "none");
}
// 用户点击输入框时终止所有动画
$("#search-input").on("keydown", function(event) {
    if (event.key === "Enter" && !event.originalEvent.isComposing) $("#search-button").click();
}).on("click input", function() {
    gotoBeginStatus(); // 重置页面状态
});
// “百度一下”按钮按下事件
$("#search-button").mousedown(function() {
    $("#search-button").addClass("wb-click"); // 更新按钮点击样式
});
// “百度一下”按钮释放事件
$("#search-button").mouseup(function() {
    $("#search-button").removeClass("wb-click"); // 更新按钮点击样式
});
// “百度一下”按钮的响应事件
$("#search-button").click(function() {
    // 获取输入框输入内容
    input_text = $("#search-input").val();
    input_text = input_text.trim();
    // 重置页面状态
    gotoBeginStatus();
    // 根据输入框内容更新显示样式
    if (input_text.length !== 0) {
        $("#tip1").text("蕴藏知识的链接已经生成");
        $("#tip2").text("点击\"复制链接\"即可复制到剪切板");
        $("#link").css("display", "block");
    }
    query_text = encodeURIComponent(input_text);
    $("#tip-input").val(hostname + "?q=" + query_text);
});
// 主要业务逻辑
$(document).ready(function() {
    var query = new URLSearchParams(window.location.search).get("q")?.trim();
    if (!query) return;
    if (query.length !== 0) {
        // 参数不为空时呈现动态
        // 更新输入框与提示框内容
        $("#search-input").val("");
        $("#tip1").text("其实找资料特别简单呢");
        $("#tip2").text("跟着我一起输入你想知道的问题");
        // 获取输入框与按钮的位置
        input_offest = $("#search-input").offset();
        button_offest = $("#search-button").offset();
        console.log("输入框位置");
        console.log(input_offest);
        console.log("按钮位置");
        console.log(button_offest);
        // 显示鼠标图案
        mouse_obj = $("#fake-mouse");
        mouse_obj.css({
            "display": "block",
            "top": "240px",
            "left": "0"
        });
        // 从初始位置移动至输入框
        mouse_obj.animate({
            "top": input_offest.top + 30,
            "left": input_offest.left + 10,
        }, 2000, "swing", function() {
            // 计算每个字符的输入时间
            $("#tip2").text("输入之后点击\"百度一下\"按钮");
            time = 1800 / query.length;
            addSearchText(query, time); // 逐个写入文本内容
        });
        // 从输入框位置移动至按钮
        mouse_obj.animate({
            "top": button_offest.top + 10,
            "left": button_offest.left + 45
        }, 2000, "swing", function() {
            $("#search-button").addClass("wb-click");
            $("#tip2").text("然后就能找到你想要的答案啦");
            navigate = "https://www.baidu.com/s?wd=";
            navigate += encodeURIComponent(query);
            console.log("百度一下")
            console.log(navigate);
            navigationTimer = setTimeout(function() {
                window.location.href = navigate;
            }, 1500);
        });
    }
});