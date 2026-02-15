const days = 30;

/* LOAD DATA */

let habitsList = JSON.parse(localStorage.getItem("habitNames")) || [
    "Gym workout",
    "Evening run",
    "10-12k steps",
    "Deep work",
    "Journal",
    "Water 3-4L"
];

let data = JSON.parse(localStorage.getItem("habitData"));

if(!data){
    data = habitsList.map(()=>Array(days).fill(false));
    save();
}

function save(){
    localStorage.setItem("habitNames", JSON.stringify(habitsList));
    localStorage.setItem("habitData", JSON.stringify(data));
}

/* NAVIGATION */

function goToProgress(){ window.location="progress.html"; }
function goBack(){ window.location="index.html"; }

/* ADD HABIT */

function addHabit(){
    let name = prompt("Enter new habit:");
    if(!name) return;

    habitsList.push(name);
    data.push(Array(days).fill(false));
    save();
    render();
}

/* DELETE HABIT */

function deleteHabit(index){
    if(!confirm("Delete this habit?")) return;

    habitsList.splice(index,1);
    data.splice(index,1);

    save();
    render();
}

/* TRACKER PAGE */

function render(){

    const tableDiv=document.getElementById("table");
    if(!tableDiv) return;

    let table="<table><tr><th>Habit</th><th>Remove</th>";

    for(let d=1; d<=days; d++) table+=`<th>${d}</th>`;
    table+="</tr>";

    let total=0, done=0;

    habitsList.forEach((habit,i)=>{

        table+=`<tr>
                    <td>${habit}</td>
                    <td><button onclick="deleteHabit(${i})">❌</button></td>`;

        for(let d=0; d<days; d++){
            total++;
            if(data[i][d]) done++;

            table+=`
            <td>
                <div class="box ${data[i][d]?'checked':''}"
                     onclick="toggle(${i},${d})"></div>
            </td>`;
        }

        table+="</tr>";
    });

    table+="</table>";
    tableDiv.innerHTML=table;

    let percent = total ? Math.round(done/total*100) : 0;

    progressText.innerText=percent+"% Completed";
    progressFill.style.width=percent+"%";
}

function toggle(i,d){
    data[i][d]=!data[i][d];
    save();
    render();
}

render();

/* DASHBOARD PAGE */

let donut, radar, bar, line;

window.onload=function(){

    const select=document.getElementById("habitSelect");
    if(!select) return;

    select.innerHTML='<option value="all">All Habits</option>';

    habitsList.forEach((h,i)=>{
        select.innerHTML+=`<option value="${i}">${h}</option>`;
    });

    updateCharts("all");
};

function updateCharts(type){

    let total=0, done=0;
    let habitPercents=[];
    let daily=Array(days).fill(0);

    if(type==="all"){

        data.forEach((habit,i)=>{
            let count=0;
            habit.forEach((v,d)=>{
                total++;
                if(v){
                    done++;
                    count++;
                    daily[d]++;
                }
            });
            habitPercents.push(Math.round(count/days*100));
        });

    } else {

        let i=parseInt(type);
        let count=0;

        data[i].forEach((v,d)=>{
            total++;
            if(v){
                done++;
                count++;
                daily[d]++;
            }
        });

        habitPercents=[Math.round(count/days*100)];
    }

    let cumulative=[];
    let sum=0;
    daily.forEach(v=>{ sum+=v; cumulative.push(sum); });

    let percent = total ? Math.round(done/total*100) : 0;

    [donut,radar,bar,line].forEach(c=>c?.destroy());

    const commonOptions = {
        responsive:true,
        maintainAspectRatio:false,
        animation:{
            duration:1500,
            easing:'easeOutQuart'
        },
        plugins:{
            legend:{
                labels:{
                    color:"white",
                    font:{ size:14 }
                }
            }
        }
    };

    /* Donut Chart */
    donut=new Chart(donutChart,{
        type:'doughnut',
        data:{
            labels:["Done","Left"],
            datasets:[{
                label:"Completion",
                data:[percent,100-percent],
                borderWidth:0
            }]
        },
        options:commonOptions
    });

    /* Radar Chart */
    radar=new Chart(radarChart,{
        type:'radar',
        data:{
            labels:type==="all"?habitsList:[habitsList[type]],
            datasets:[{
                label:"Habit %",
                data:habitPercents,
                fill:true
            }]
        },
        options:{
            ...commonOptions,
            scales:{
                r:{
                    min:0,
                    max:100,
                    ticks:{ color:"white" },
                    grid:{ color:"rgba(255,255,255,0.25)" },
                    angleLines:{ color:"rgba(255,255,255,0.25)" }
                }
            }
        }
    });

    /* PREMIUM SMOOTH BAR CHART */
    bar=new Chart(barChart,{
        type:'bar',
        data:{
            labels:type==="all"?habitsList:[habitsList[type]],
            datasets:[{
                label:"Habit %",
                data:habitPercents,
                borderRadius:12,
                borderSkipped:false,
                barThickness:40,
                maxBarThickness:60,
                categoryPercentage:0.6,
                barPercentage:0.7
            }]
        },
        options:{
            ...commonOptions,
            animation:{
                duration:1500,
                easing:'easeOutExpo'
            },
            scales:{
                x:{
                    ticks:{ color:"white" },
                    grid:{ display:false }
                },
                y:{
                    beginAtZero:true,
                    max:100,
                    ticks:{ color:"white" },
                    grid:{ color:"rgba(255,255,255,0.15)" }
                }
            }
        }
    });

    /* EXTRA SMOOTH LINE CHART */
    line=new Chart(lineChart,{
        type:'line',
        data:{
            labels:[...Array(days).keys()].map(x=>x+1),
            datasets:[{
                label:"Cumulative Progress",
                data:cumulative,
                tension:0.6,
                fill:true,
                pointRadius:4
            }]
        },
        options:commonOptions
    });
}

function singleHabitChart(){
    updateCharts(habitSelect.value);
}
