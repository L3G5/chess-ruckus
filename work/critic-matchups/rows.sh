set -eu
file=$1
prefix=$2
shift 2
args=()
for clip in "$@"; do args+=('-threads' '1' '-i' "screens/$prefix-$clip.png");done
ffmpeg -v error -y "${args[@]}" -filter_complex "vstack=inputs=$#,scale=812:-2" -frames:v 1 "screens/$file.png"
