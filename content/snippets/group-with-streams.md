---
title: Group names by first letter
language: java
summary: Group a list of names by initial using Java streams, in sorted order.
tags:
  - java
  - streams
runnable: false
published: true
code: |-
  import java.util.*;
  import java.util.stream.*;

  public class Demo {
      public static void main(String[] args) {
          List<String> names = List.of("Asha", "Ben", "Arun", "Bala", "Charu");
          Map<Character, List<String>> byInitial = names.stream()
              .collect(Collectors.groupingBy(n -> n.charAt(0), TreeMap::new, Collectors.toList()));
          System.out.println(byInitial);
      }
  }
output: |-
  {A=[Asha, Arun], B=[Ben, Bala], C=[Charu]}
---
`groupingBy` takes a classifier (the first character), a map factory (`TreeMap::new`, so keys come out sorted) and a downstream collector (`toList`). This example is not run in the browser: the output shown was produced by compiling and running it locally.
