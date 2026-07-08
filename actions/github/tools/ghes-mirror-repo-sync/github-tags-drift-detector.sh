# --- Parse branches.txt using a portable awk command ---
branches_json=$(awk '
  # Match lines containing ".." and "->"
  /->/ && /\.\./ {
    # $NF is the last field (the branch name)
    name = $NF;

    # Split the first field (e.g., "0cde217..bcfcdd0") by ".."
    split($1, arr, /\.\./);
    sha = arr[2];

    # Print the JSON object, followed by a comma
    printf("{\"name\":\"%s\", \"sha\":\"%s\"},", name, sha);
  }
' branches.txt | sed 's/,$//') # Use sed to remove the final trailing comma

# --- Parse tags.txt using the correct field number ---
tags_json=$(awk '
  # Match lines containing "[new tag]"
  /\[new tag\]/ {
    # The tag name is the 4th field, not the 3rd
    tag = $4;

    # Build the shell command to get the SHA for the tag
    cmd = "git rev-parse --short " tag " 2>/dev/null";

    # Execute the command and read its output into the "sha" variable
    if ((cmd | getline sha) > 0) {
      # Only print if we successfully get a SHA
      printf("{\"name\":\"%s\", \"sha\":\"%s\"},", tag, sha);
    }
    close(cmd);
  }
' tags.txt | sed 's/,$//') # Use sed to remove the final trailing comma

# --- Build the final JSON object with jq ---
OUTPUT=$(jq -c -n --argjson branches "[$branches_json]" --argjson tags "[$tags_json]" \
 '{
    branchesSync: {
      total: ($branches | length),
      set: $branches
    },
    tagsSync: {
      total: ($tags | length),
      set: $tags
    }
  }')

echo "{ \"sync\": '${OUTPUT}' }"
