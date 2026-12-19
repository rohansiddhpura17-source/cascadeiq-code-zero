mkdir -p ../QA
runcheck(){
 node "$1.cjs" "$2" >"../QA/$2.txt" 2>&1
 echo "$2 $?" >>../QA/runs.txt
}
runcheck browser.test demo
runcheck replay.test replay
runcheck regression verify
runcheck graphics.test settings
runcheck browser.test controls
runcheck browser.test incident
runcheck graphics.test disasters
runcheck measure after

runcheck service.browser servicesBrowser
runcheck sky.test sky
runcheck v9.verify v9verify
runcheck city.test cityFinal
